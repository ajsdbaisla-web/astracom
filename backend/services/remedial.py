import os
from typing import Any, Dict, List, Optional, Tuple

from google import genai
from dotenv import load_dotenv

load_dotenv()

GEMINI_REMEDIAL_MODEL = os.getenv("GEMINI_REMEDIAL_MODEL", "gemini-2.5-flash")
GEMINI_REMEDIAL_FALLBACKS = (
    GEMINI_REMEDIAL_MODEL,
    "gemini-2.5-flash",
    "gemini-2.0-flash",
    "gemini-1.5-flash",
)


class AIHandoutService:
    def __init__(self):
        self.ai_enabled = False
        self.gemini_api_key = os.getenv("GEMINI_API_KEY")
        self.openai_api_key = os.getenv("OPENAI_API_KEY")
        self.remedial_model = GEMINI_REMEDIAL_MODEL

        if self.gemini_api_key:
            try:
                self.ai_client = genai.Client(api_key=self.gemini_api_key)
                self.ai_enabled = True
                self.ai_provider = "gemini"
                print(
                    f"[INFO] Remedial AI (Gemini) ready — primary model: {self.remedial_model}"
                )
            except Exception as e:
                print(f"[WARNING] Could not initialize Handout AI: {e}")
        elif self.openai_api_key:
            try:
                from openai import OpenAI
                self.ai_client = OpenAI(api_key=self.openai_api_key)
                self.ai_enabled = True
                self.ai_provider = "openai"
                print("[INFO] Handout AI (OpenAI) client initialized successfully.")
            except Exception as e:
                print(f"[WARNING] Could not initialize Handout AI: {e}")
        else:
            print("[INFO] Running Handout AI in DEMO mode with high-quality local generation.")

    def get_status(self) -> Dict[str, Any]:
        return {
            "ai_enabled": self.ai_enabled,
            "provider": getattr(self, "ai_provider", None),
            "remedial_model": self.remedial_model if self.ai_provider == "gemini" else "gpt-4o-mini",
        }

    def _unique_models(self) -> List[str]:
        seen = set()
        ordered = []
        for model in GEMINI_REMEDIAL_FALLBACKS:
            if model not in seen:
                seen.add(model)
                ordered.append(model)
        return ordered

    def _call_gemini(self, prompt: str) -> Tuple[str, str]:
        last_error = None
        for model_name in self._unique_models():
            try:
                response = self.ai_client.models.generate_content(
                    model=model_name,
                    contents=prompt,
                )
                text = (response.text or "").strip()
                if text:
                    return text, model_name
            except Exception as exc:
                last_error = exc
                continue
        raise last_error or RuntimeError("All Gemini remedial models failed")

    def generate_student_remedial_solution(
        self,
        student_name: str,
        subject: str,
        weak_topics: List[str],
        weak_point_details: Optional[List[Dict[str, Any]]] = None,
        exam_score_pct: Optional[float] = None,
    ) -> Dict[str, Any]:
        """
        Build a personalized remedial study guide for one student.
        Uses Gemini 2.5 Flash by default when GEMINI_API_KEY is set.
        """
        topics_str = ", ".join(weak_topics) if weak_topics else "General Subject Basics"
        gaps_block = ""
        if weak_point_details:
            lines = [
                f"- {item.get('topic', 'Topic')} ({item.get('subject', subject)}): "
                f"{item.get('score', 'N/A')}% — {item.get('tip', 'Review core concepts.')}"
                for item in weak_point_details[:5]
            ]
            gaps_block = "\n".join(lines)

        score_line = ""
        if exam_score_pct is not None:
            score_line = f"\nLatest exam score: {round(exam_score_pct, 1)}% in {subject}."

        prompt = f"""
You are a supportive CBSE tutor for Indian school students. Write a personalized remedial solution guide.

Student: {student_name}
Subject: {subject}
Weak topics: {topics_str}
{score_line}
Detailed gaps:
{gaps_block or "- Focus on fundamentals and exam-style practice."}

Write in clear Markdown with:
1. # Remedial Solution Guide for {student_name}
2. ## What to fix first (priority order for weak topics)
3. ## Simple explanations (use Hinglish-friendly tone where helpful)
4. ## Step-by-step solved examples (2 problems tied to the weak topics)
5. ## Practice set (3 questions with short hints)
6. ## 7-day mini study plan (daily 20-minute tasks)

Be encouraging, specific, and exam-focused. Do not be generic.
"""

        if not self.ai_enabled:
            content = self._mock_student_handout(student_name, subject, weak_topics)
            return {
                "content": content,
                "model": "demo",
                "ai_enabled": False,
                "provider": "demo",
            }

        try:
            if self.ai_provider == "gemini":
                content, model_used = self._call_gemini(prompt)
                return {
                    "content": content,
                    "model": model_used,
                    "ai_enabled": True,
                    "provider": "gemini",
                }

            response = self.ai_client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[{"role": "user", "content": prompt}],
            )
            return {
                "content": response.choices[0].message.content,
                "model": "gpt-4o-mini",
                "ai_enabled": True,
                "provider": "openai",
            }
        except Exception as e:
            print(f"[ERROR] Student remedial generation failed: {e}. Falling back to demo mock.")
            return {
                "content": self._mock_student_handout(student_name, subject, weak_topics),
                "model": "demo",
                "ai_enabled": False,
                "provider": "demo",
            }

    def generate_student_handout(
        self,
        student_name: str,
        subject: str,
        weak_topics: List[str],
    ) -> str:
        """Backward-compatible wrapper returning Markdown text only."""
        return self.generate_student_remedial_solution(
            student_name, subject, weak_topics
        )["content"]

    def generate_class_handout(self, class_name: str, subject: str, weak_topics: List[str]) -> str:
        topics_str = ", ".join(weak_topics) if weak_topics else "General Curriculum Chapters"

        if not self.ai_enabled:
            return self._mock_class_handout(class_name, subject, weak_topics)

        prompt = f"""
You are a highly experienced Indian School Tutor specializing in remedial education.
Generate a comprehensive Remedial Study Handout for Class {class_name}, subject {subject}.
Target weak areas: {topics_str}.

Use Markdown with:
1. # Class Remedial Study Handout: {subject}
2. ## Diagnostic Summary
3. ## Simplified Concept Refreshers (Hinglish/English friendly)
4. ## Worked Examples (2-3)
5. ## Practice Worksheet (3 questions + answer key)
"""

        try:
            if self.ai_provider == "gemini":
                content, _ = self._call_gemini(prompt)
                return content
            response = self.ai_client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[{"role": "user", "content": prompt}],
            )
            return response.choices[0].message.content
        except Exception as e:
            print(f"[ERROR] AI Class Handout generation failed: {e}. Falling back to demo mock.")
            return self._mock_class_handout(class_name, subject, weak_topics)

    def _mock_class_handout(self, class_name: str, subject: str, weak_topics: List[str]) -> str:
        topics_str = ", ".join(weak_topics) if weak_topics else "Trigonometry, Organic Chemistry"
        template = r"""# Class Remedial Study Handout: {subject} (Class {class_name})

## Diagnostic Summary
Students in **Class {class_name}** need support in **{topics_str}**.

## Concept Refreshers
Review definitions, formulas, and one worked example per weak topic.

## Practice Worksheet
1. Solve a standard board-style question on {topics_str}.
2. Explain the concept in your own words.
3. Create one diagram or table to summarize the topic.

*Answer key available after class discussion.*
"""
        return template.replace("{subject}", subject).replace("{class_name}", class_name).replace("{topics_str}", topics_str)

    def _mock_student_handout(self, student_name: str, subject: str, weak_topics: List[str]) -> str:
        topics_str = ", ".join(weak_topics) if weak_topics else "core syllabus chapters"
        template = r"""# Remedial Solution Guide for {student_name}

## What to fix first
Focus on **{topics_str}** in {subject}. Start with definitions, then one solved example per topic.

## Simple explanations
Break each topic into 3 steps: definition → formula/rule → one short example.

## Step-by-step solved examples
1. Read the question carefully and list given values.
2. Choose the correct formula.
3. Substitute values and check units.

## Practice set
- Question 1: Revise the weakest topic from your last test.
- Question 2: Solve one previous-year CBSE question.
- Question 3: Explain your solution aloud to check understanding.

## 7-day mini study plan
- Day 1-2: Concept notes
- Day 3-4: Guided examples
- Day 5-6: Timed practice
- Day 7: Self-quiz and error review
"""
        return template.replace("{student_name}", student_name).replace("{topics_str}", topics_str).replace("{subject}", subject)
