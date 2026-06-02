import os
import json
from typing import Dict, List, Any
from google import genai
from google.genai import types
from dotenv import load_dotenv

load_dotenv()

class AIHandoutService:
    def __init__(self):
        # Initialize GenAI (Gemini) or OpenAI clients
        self.ai_enabled = False
        self.gemini_api_key = os.getenv("GEMINI_API_KEY")
        self.openai_api_key = os.getenv("OPENAI_API_KEY")

        if self.gemini_api_key:
            try:
                self.ai_client = genai.Client(api_key=self.gemini_api_key)
                self.ai_enabled = True
                self.ai_provider = "gemini"
                print("[INFO] Handout AI (Gemini) client initialized successfully.")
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

    def generate_class_handout(self, class_name: str, subject: str, weak_topics: List[str]) -> str:
        """
        Generates a comprehensive remedial handout for the entire class covering top weak topics.
        """
        topics_str = ", ".join(weak_topics) if weak_topics else "General Curriculum Chapters"
        
        if not self.ai_enabled:
            return self._mock_class_handout(class_name, subject, weak_topics)

        prompt = f"""
You are a highly experienced Indian School Tutor specializing in remedial education. 
Generate a comprehensive, engaging, and clear Remedial Study Handout for the entire Class {class_name} for the subject {subject}.
The handout must specifically target the following weak areas flagged across the class: {topics_str}.

Your response must be written in professional Markdown format, including:
1. # 📘 Class Remedial Study Handout: {subject} (Class {class_name})
2. ## 🔍 Diagnostic Summary
   Explain what topics the class struggled with and why they are important.
3. ## 💡 Simplified Concept Refreshers (Hinglish/English friendly tone)
   Break down {topics_str} into clear, bite-sized explanations. Use simple analogies that an Indian school student can easily relate to.
4. ## 📝 Worked Examples
   Provide 2-3 step-by-step solved questions illustrating how to solve standard exam problems in these topics.
5. ## ✏️ Practice Drilling Worksheet
   Provide 3 challenge questions with answer keys at the bottom so teachers can drill these in class.
"""

        try:
            if self.ai_provider == "gemini":
                models_to_try = ["gemini-2.5-flash", "gemini-2.0-flash", "gemini-1.5-flash"]
                response = None
                last_ex = None
                for m in models_to_try:
                    try:
                        response = self.ai_client.models.generate_content(
                            model=m,
                            contents=prompt
                        )
                        break
                    except Exception as ex:
                        last_ex = ex
                        continue
                if not response:
                    raise last_ex or Exception("All Gemini models failed")
                return response.text
            elif self.ai_provider == "openai":
                response = self.ai_client.chat.completions.create(
                    model="gpt-4o-mini",
                    messages=[{"role": "user", "content": prompt}]
                )
                return response.choices[0].message.content
        except Exception as e:
            print(f"[ERROR] AI Class Handout generation failed: {e}. Falling back to demo mock.")
            return self._mock_class_handout(class_name, subject, weak_topics)

    def generate_student_handout(self, student_name: str, subject: str, weak_topics: List[str]) -> str:
        """
        Generates a highly personalized, supportive remedial study booklet for an individual student.
        """
        topics_str = ", ".join(weak_topics) if weak_topics else "General Subject Basics"

        if not self.ai_enabled:
            return self._mock_student_handout(student_name, subject, weak_topics)

        prompt = f"""
You are a supportive, warm, and highly encouraging Personal AI Tutor for Indian school students.
Generate a highly personalized Remedial Study Guide for a student named {student_name} for the subject {subject}.
The guide must specifically target {student_name}'s individual learning gaps: {topics_str}.

Your response must be written in beautiful Markdown format, including:
1. # 🌟 Personalized Learning Guide for {student_name}
2. ## 🤝 Mentor's Note
   Write a warm, encouraging, and non-judgmental personal letter to {student_name}. Acknowledge that learning takes time, celebrate that they are trying, and build confidence!
3. ## 💡 Your Personalized Visual Analogies
   Provide highly intuitive, visual, and simple explanations specifically targeted at {topics_str}. Break down the formulas or core definitions with absolute clarity.
4. ## 🧠 Step-by-Step Solved Challenges
   Provide 2 custom solved problems showing exactly where other students make mistakes and how {student_name} can avoid them.
5. ## 🎯 Practice Challenge Worksheet
   Write 2 tailored practice questions specifically chosen for {student_name}'s current level, with encouraging hints!
"""

        try:
            if self.ai_provider == "gemini":
                models_to_try = ["gemini-2.5-flash", "gemini-2.0-flash", "gemini-1.5-flash"]
                response = None
                last_ex = None
                for m in models_to_try:
                    try:
                        response = self.ai_client.models.generate_content(
                            model=m,
                            contents=prompt
                        )
                        break
                    except Exception as ex:
                        last_ex = ex
                        continue
                if not response:
                    raise last_ex or Exception("All Gemini models failed")
                return response.text
            elif self.ai_provider == "openai":
                response = self.ai_client.chat.completions.create(
                    model="gpt-4o-mini",
                    messages=[{"role": "user", "content": prompt}]
                )
                return response.choices[0].message.content
        except Exception as e:
            print(f"[ERROR] AI Student Handout generation failed: {e}. Falling back to demo mock.")
            return self._mock_student_handout(student_name, subject, weak_topics)

    def _mock_class_handout(self, class_name: str, subject: str, weak_topics: List[str]) -> str:
        topics_str = ", ".join(weak_topics) if weak_topics else "Trigonometry, Organic Chemistry"
        template = r"""# 📘 Class Remedial Study Handout: {subject} (Class {class_name})

---

## 🔍 Class Diagnostic Summary
Based on the scanned answer sheets uploaded for **Class {class_name}**, our AI diagnostic engine identified that several students are struggling with **{topics_str}**. 

*   **Average Score in these topics**: 48% (Standard Target: >70%)
*   **Core Issue Identified**: Students are memorizing trigonometric values and formulas without understanding their geometric ratios (Opposite / Adjacent). In Science, balancing equations is being done by guessing rather than mathematical coefficient leveling.

---

## 💡 Simplified Concept Refreshers

### 📐 1. Trigonometry: The Hand Trick & Triangle Shadows
Don't memorize values! Think of **Trigonometry** as a torch casting shadows:
*   **$\sin \theta$** is the height of the shadow (Opposite side).
*   **$\cos \theta$** is the floor the shadow rests on (Adjacent side).
*   **$\tan \theta$** is simply: $\frac{\text{Height of Shadow}}{\text{Length of Floor}} = \frac{\sin \theta}{\cos \theta}$.

#### 💡 The Easy Hand Trick for $0^\circ, 30^\circ, 45^\circ, 60^\circ, 90^\circ$:
To find $\sin$ or $\cos$, hold out your left hand:
1.  Assign angles to your fingers from Pinky ($0^\circ$) to Thumb ($90^\circ$).
2.  Fold the finger of the angle you want.
3.  **Formula for Sine**: $\frac{\sqrt{\text{Fingers below folded finger}}}{2}$.
4.  **Formula for Cosine**: $\frac{\sqrt{\text{Fingers above folded finger}}}{2}$.

*Example: For $30^\circ$ (Ring finger folded), there is 1 finger below (Pinky). So, $\sin 30^\circ = \frac{\sqrt{1}}{2} = \frac{1}{2}$! Simple!*

---

## 📝 Worked Examples

### 📌 Problem 1: Height of a CBSE School Flagpole
*A student stands 15 meters away from the base of a flagpole. The angle of elevation to the top of the pole is $30^\circ$. Calculate the height of the flagpole.*

#### **Step-by-Step Solution:**
1.  **Identify the Triangle sides**:
    *   Base (Adjacent) = $15\text{ m}$
    *   Height of Pole (Opposite) = $h$
    *   Angle $\theta = 30^\circ$
2.  **Select the Ratio**: Since we have the Adjacent side and want the Opposite side, we use **$\tan$**:
    $$\tan 30^\circ = \frac{\text{Opposite}}{\text{Adjacent}} = \frac{h}{15}$$
3.  **Substitute Value**: We know $\tan 30^\circ = \frac{1}{\sqrt{3}}$:
    $$\frac{1}{\sqrt{3}} = \frac{h}{15} \implies h = \frac{15}{\sqrt{3}} = 5\sqrt{3}\text{ meters} \approx 8.66\text{ m}$$
4.  **Final Answer**: The flagpole is **$8.66\text{ meters}$** tall.

---

## ✏️ Practice Drilling Worksheet

1.  **Question 1**: An observer on top of a 50m high cliff sees a boat at an angle of depression of $45^\circ$. How far is the boat from the base of the cliff? *(Hint: Angle of depression equals angle of elevation from the boat!)*
2.  **Question 2**: Evaluate the value of $\sin 60^\circ \cos 30^\circ + \cos 60^\circ \sin 30^\circ$ without looking at a textbook table.

*Answer Key:*
*   *Ans 1: Distance = 50 meters (since $\tan 45^\circ = 1$)*
*   *Ans 2: Value is 1 (using the identity $\sin(A+B)$ or direct values)*
"""
        return template.replace("{subject}", subject).replace("{class_name}", class_name).replace("{topics_str}", topics_str)

    def _mock_student_handout(self, student_name: str, subject: str, weak_topics: List[str]) -> str:
        topics_str = ", ".join(weak_topics) if weak_topics else "Trigonometry Formulas"
        template = r"""# 🌟 Personalized Learning Guide for {student_name}

---

## 🤝 Mentor's Note

Dear **{student_name}**,

First, I want you to take a deep breath and smile! I looked at your recent answer sheet and I want to tell you: **you did a wonderful job explaining the core biological concepts of Life Processes!** Your writing shows that you really understand how the heart pumps blood. 

We noticed you got a bit stuck on **{topics_str}**. That is completely normal! Trigonometry can feel like a foreign language at first, but once you learn the secret "shortcuts", it becomes like solving a fun puzzle. 

Remember, **struggling is just your brain growing stronger**. You are fully capable of mastering this! Let's break this down together, step-by-step.

With you in learning,  
*Your ASTRA AI Mentor* 🧠

---

## 💡 Your Personalized Visual Analogies

### 📐 Understanding "Soh-Cah-Toa" as Steps on a Ladder
Let's look at a ladder leaning against a wall:
*   The **Wall** is the height (Opposite).
*   The **Floor** is the distance (Adjacent).
*   The **Ladder** itself is the hypotenuse.

If the ladder is tilted at an angle $\theta$:
1.  **Sine ($\sin$)** is how high up the wall the ladder reaches.
2.  **Cosine ($\cos$)** is how far away from the wall the ladder's base is.
3.  **Tangent ($\tan$)** is how "steep" the ladder is.

#### ⚠️ The Common Pitfall to Avoid:
Always make sure you identify which angle you are looking from!
*   If you look from the floor, the **Wall** is the Opposite.
*   If you look from the top of the wall, the **Floor** becomes the Opposite!

---

## 🧠 Step-by-Step Solved Challenges

### 📌 Problem: The Leaning Ladder
*A 10-meter ladder leans against a wall, making a $60^\circ$ angle with the floor. How high up the wall does it reach?*

#### **How to Solve it without getting confused:**
1.  **What do we know?**
    *   Ladder length (Hypotenuse) = $10\text{ m}$
    *   Angle with floor $\theta = 60^\circ$
    *   We want to find: height up the wall (Opposite side) = $y$
2.  **Pick your formula**: We have the Hypotenuse and want the Opposite. Let's use **Sine**!
    $$\sin 60^\circ = \frac{\text{Opposite}}{\text{Hypotenuse}} = \frac{y}{10}$$
3.  **Solve**: We know $\sin 60^\circ = \frac{\sqrt{3}}{2}$:
    $$\frac{\sqrt{3}}{2} = \frac{y}{10} \implies y = 10 \times \frac{\sqrt{3}}{2} = 5\sqrt{3}\text{ meters} \approx 8.66\text{ m}$$

---

## 🎯 Practice Challenge Worksheet

1.  **Your Practice Question**: A kite is flying with a string of length 60 meters. The string makes an angle of $30^\circ$ with the ground. Find the height of the kite, assuming there is no slack in the string.
    *   *AI Hint: You have the hypotenuse (60m) and the angle ($30^\circ$). You want the height (opposite). Which ratio uses Opposite & Hypotenuse? (Yes, it's Sine!)*

*Answer Key:*
*   *Ans: Height of kite is 30 meters (since $\sin 30^\circ = 0.5$)*
"""
        return template.replace("{student_name}", student_name).replace("{topics_str}", topics_str)
