import os
import json
from typing import Dict, List, Any, Optional, Tuple

import cv2
import numpy as np
from google.cloud import vision
from google import genai
from google.genai import types
from dotenv import load_dotenv

from services.vision_client import create_vision_client

load_dotenv()

# Maximum upload size: 25 MB
MAX_UPLOAD_SIZE = 25 * 1024 * 1024
ALLOWED_IMAGE_TYPES = {'.png', '.jpg', '.jpeg', '.bmp', '.tiff', '.tif', '.webp'}
ALLOWED_FILE_TYPES = ALLOWED_IMAGE_TYPES | {'.pdf'}

# Indian classroom papers are often English + Hindi
VISION_LANGUAGE_HINTS = ["en", "hi"]


class HTRGradingService:
    def __init__(self):
        self.vision_client, self.vision_status = create_vision_client()
        self.vision_enabled = bool(self.vision_status.get("enabled"))

        if self.vision_enabled:
            print(
                "[INFO] Google Cloud Vision API connected "
                f"(project={self.vision_status.get('project_id')}, "
                f"source={self.vision_status.get('credentials_source')})."
            )
        else:
            print(
                "[INFO] Google Cloud Vision unavailable — OCR runs in DEMO mode. "
                f"Reason: {self.vision_status.get('error')}"
            )

        self.ai_enabled = False
        self.gemini_api_key = os.getenv("GEMINI_API_KEY")
        self.openai_api_key = os.getenv("OPENAI_API_KEY")

        if self.gemini_api_key:
            try:
                self.ai_client = genai.Client(api_key=self.gemini_api_key)
                self.ai_enabled = True
                self.ai_provider = "gemini"
                print("[INFO] Gemini GenAI client initialized successfully.")
            except Exception as e:
                print(f"[WARNING] Could not initialize Gemini client: {e}")
        elif self.openai_api_key:
            try:
                from openai import OpenAI
                self.ai_client = OpenAI(api_key=self.openai_api_key)
                self.ai_enabled = True
                self.ai_provider = "openai"
                print("[INFO] OpenAI client initialized successfully.")
            except Exception as e:
                print(f"[WARNING] Could not initialize OpenAI client: {e}")
        else:
            print("[INFO] No AI API keys (GEMINI_API_KEY or OPENAI_API_KEY) found. Running AI grading in DEMO mode.")

    def get_ocr_status(self) -> Dict[str, Any]:
        return {
            "vision_enabled": self.vision_enabled,
            "vision_mode": self.vision_status.get("mode", "demo"),
            "project_id": self.vision_status.get("project_id"),
            "credentials_source": self.vision_status.get("credentials_source"),
            "vision_error": self.vision_status.get("error"),
            "ai_enabled": self.ai_enabled,
            "ai_provider": getattr(self, "ai_provider", None),
            "supported_formats": sorted(ALLOWED_FILE_TYPES),
            "max_upload_mb": MAX_UPLOAD_SIZE // (1024 * 1024),
        }

    def pdf_to_images(self, pdf_bytes: bytes) -> List[bytes]:
        """Convert each PDF page to a PNG image for Vision OCR."""
        try:
            import fitz  # PyMuPDF
        except ImportError:
            raise ValueError(
                "PDF support requires PyMuPDF. Install with: pip install PyMuPDF"
            )

        images = []
        doc = fitz.open(stream=pdf_bytes, filetype="pdf")
        for page_num in range(len(doc)):
            page = doc.load_page(page_num)
            pix = page.get_pixmap(dpi=200)
            images.append(pix.tobytes("png"))
        doc.close()
        return images

    def preprocess_image(self, image_bytes: bytes) -> bytes:
        """Deskew and binarize a scanned page to improve Vision OCR accuracy."""
        nparr = np.frombuffer(image_bytes, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

        if img is None:
            raise ValueError("Invalid image file provided.")

        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)

        inverted = cv2.bitwise_not(gray)
        thresh = cv2.threshold(inverted, 0, 255, cv2.THRESH_BINARY | cv2.THRESH_OTSU)[1]

        coords = np.column_stack(np.where(thresh > 0))
        if len(coords) > 0:
            angle = cv2.minAreaRect(coords)[-1]
            if angle < -45:
                angle = -(90 + angle)
            else:
                angle = -angle

            if abs(angle) > 0.5:
                (h, w) = img.shape[:2]
                center = (w // 2, h // 2)
                rotation = cv2.getRotationMatrix2D(center, angle, 1.0)
                gray = cv2.warpAffine(
                    gray, rotation, (w, h),
                    flags=cv2.INTER_CUBIC,
                    borderMode=cv2.BORDER_REPLICATE,
                )

        filtered = cv2.bilateralFilter(gray, 9, 75, 75)
        binary = cv2.adaptiveThreshold(
            filtered, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY, 15, 8
        )

        _, encoded_img = cv2.imencode(".png", binary)
        return encoded_img.tobytes()

    def transcribe_handwriting(self, file_bytes: bytes, filename: str = "upload.png") -> Tuple[str, str]:
        """
        OCR handwritten answer sheets via Google Cloud Vision Document Text Detection.

        Returns:
            (extracted_text, ocr_engine) where ocr_engine is
            'google_cloud_vision' or 'demo'.
        """
        if not self.vision_enabled:
            return self._mock_htr_transcription(), "demo"

        try:
            ext = os.path.splitext(filename)[1].lower()

            if ext == '.pdf':
                page_images = self.pdf_to_images(file_bytes)
                all_text = []
                for i, page_img in enumerate(page_images):
                    cleaned = self.preprocess_image(page_img)
                    text = self._ocr_single_image(cleaned)
                    if text:
                        all_text.append(f"--- Page {i + 1} ---\n{text}")
                merged = "\n\n".join(all_text)
                if merged.strip():
                    return merged, "google_cloud_vision"
                return self._mock_htr_transcription(), "demo"

            cleaned_bytes = self.preprocess_image(file_bytes)
            text = self._ocr_single_image(cleaned_bytes)
            if text.strip():
                return text, "google_cloud_vision"
            return self._mock_htr_transcription(), "demo"

        except Exception as e:
            print(f"[ERROR] HTR transcription failed: {e}. Falling back to demo mock transcription.")
            return self._mock_htr_transcription(), "demo"

    def _vision_image_context(self) -> vision.ImageContext:
        return vision.ImageContext(language_hints=VISION_LANGUAGE_HINTS)

    def _ocr_single_image(self, image_bytes: bytes) -> str:
        """Run Google Vision document text detection on one image."""
        image = vision.Image(content=image_bytes)
        context = self._vision_image_context()

        response = self.vision_client.document_text_detection(image=image, image_context=context)

        if response.error.message:
            raise RuntimeError(f"Google Vision API error: {response.error.message}")

        if response.full_text_annotation and response.full_text_annotation.text:
            return response.full_text_annotation.text.strip()

        # Sparse pages: fall back to standard text detection
        fallback = self.vision_client.text_detection(image=image, image_context=context)
        if fallback.error.message:
            raise RuntimeError(f"Google Vision API error: {fallback.error.message}")

        annotations = fallback.text_annotations
        if annotations:
            return annotations[0].description.strip()

        return ""

    def extract_question_paper_text(self, file_bytes: bytes, filename: str) -> Tuple[str, str]:
        """Extract printed/handwritten text from a question paper image or PDF."""
        if not self.vision_enabled:
            return (
                "[DEMO MODE] Question paper text extraction requires Google Cloud Vision credentials.",
                "demo",
            )

        try:
            ext = os.path.splitext(filename)[1].lower()

            if ext == '.pdf':
                page_images = self.pdf_to_images(file_bytes)
                all_text = []
                for page_img in page_images:
                    cleaned = self.preprocess_image(page_img)
                    text = self._ocr_single_image(cleaned)
                    if text:
                        all_text.append(text)
                merged = "\n\n".join(all_text)
                return merged, "google_cloud_vision" if merged.strip() else "demo"

            cleaned = self.preprocess_image(file_bytes)
            text = self._ocr_single_image(cleaned)
            return text, "google_cloud_vision" if text.strip() else "demo"
        except Exception as e:
            print(f"[ERROR] Question paper extraction failed: {e}")
            return f"Error extracting question paper: {str(e)}", "demo"

    def grade_answer_with_ai(
        self,
        question_text: str,
        student_answer: str,
        rubric: str,
        max_marks: float,
        question_paper_context: Optional[str] = None,
    ) -> Dict[str, Any]:
        """Grade a transcribed answer with Gemini or OpenAI against a CBSE rubric."""
        if not self.ai_enabled or not student_answer:
            return self._mock_ai_grading(question_text, student_answer, rubric, max_marks)

        qp_context_str = ""
        if question_paper_context:
            qp_context_str = f"\nAdditional Context (Extracted Question Paper Text):\n{question_paper_context}\n"

        prompt = f"""
You are an expert CBSE Board School Examiner. Grade the following student's handwritten answer (transcribed via OCR) against the official Answer Key / Rubric.
{qp_context_str}
Question: {question_text}
Max Marks: {max_marks}
Grading Rubric / Reference Answer:
{rubric}

Student's Transcribed Answer:
\"\"\"
{student_answer}
\"\"\"

Evaluate the answer thoroughly. Be fair, but ensure concepts are correctly explained.
Provide your response strictly in the following JSON format:
{{
  "score": <float, e.g. 4.5, out of max_marks>,
  "rationale": "<string, detailed teacher feedback in clear English/Hindi>",
  "missed_concepts": ["<string, specific subtopic/concept student missed>", "..."],
  "concepts_explained": ["<string, specific concept student got correct>", "..."]
}}
"""

        try:
            if self.ai_provider == "gemini":
                models_to_try = [
                    "gemini-2.5-pro", "gemini-2.5-flash", "gemini-1.5-pro",
                    "gemini-2.0-flash", "gemini-1.5-flash",
                ]
                response = None
                last_ex = None
                for model_name in models_to_try:
                    try:
                        response = self.ai_client.models.generate_content(
                            model=model_name,
                            contents=prompt,
                            config=types.GenerateContentConfig(
                                response_mime_type="application/json"
                            ),
                        )
                        break
                    except Exception as ex:
                        last_ex = ex
                        continue
                if not response:
                    raise last_ex or Exception("All Gemini models failed")
                return json.loads(response.text)

            if self.ai_provider == "openai":
                response = self.ai_client.chat.completions.create(
                    model="gpt-4o-mini",
                    messages=[{"role": "user", "content": prompt}],
                    response_format={"type": "json_object"},
                )
                return json.loads(response.choices[0].message.content)

        except Exception as e:
            print(f"[ERROR] AI Rubric grading failed: {e}. Falling back to local mock grading.")

        return self._mock_ai_grading(question_text, student_answer, rubric, max_marks)

    def _mock_htr_transcription(self) -> str:
        return """
[Q1] Photosynthesis is the process by which green plants make their own food. It happens in the leaves. 
The leaves have chlorophyll which absorbs sunlight. The plant takes carbon dioxide from the air and water from the roots. 
Using light energy, it converts them into glucose and oxygen. 
Equation is CO2 + H2O + light -> C6H12O6 + O2. But I don't remember the balancing numbers.

[Q2] Trigonometry is used in heights and distances. If we know the angle of elevation and base distance, 
we can find height using tan theta. Tan theta = opposite / adjacent. Sine theta = opposite / hypotenuse. 
For example, if angle is 30 degrees and distance is 10m, then height is 10 * tan 30 = 10 * (1/sqrt(3)) meters.
"""

    def _mock_ai_grading(
        self,
        question_text: str,
        student_answer: str,
        rubric: str,
        max_marks: float,
    ) -> Dict[str, Any]:
        score = float(max_marks)
        rationale = "The student has a strong conceptual grasp of the topic. Key definitions are accurate, but some minor details could be improved."
        missed_concepts = []
        concepts_explained = []

        if "photosynthesis" in question_text.lower():
            concepts_explained.append("Core definition of photosynthesis")
            if "chlorophyll" in student_answer.lower():
                concepts_explained.append("Role of chlorophyll")
            else:
                score -= 1.0
                missed_concepts.append("Role of chlorophyll pigment")

            if "sunlight" in student_answer.lower() or "light" in student_answer.lower():
                concepts_explained.append("Sunlight as energy source")
            else:
                score -= 1.0
                missed_concepts.append("Sunlight energy absorption")

            if "c6h12o6" in student_answer.lower() or "glucose" in student_answer.lower():
                concepts_explained.append("Chemical product formation (Glucose)")
            else:
                score -= 1.0
                missed_concepts.append("Output carbohydrate synthesis")

            if (
                "balancing" in student_answer.lower()
                or "unbalanced" in student_answer.lower()
                or "6co2" not in student_answer.lower()
            ):
                score -= 0.5
                missed_concepts.append("Balanced chemical equation (6CO2 + 6H2O -> C6H12O6 + 6O2)")
                rationale = (
                    "Good explanation of the biological process. However, the chemical equation "
                    "provided is unbalanced, costing 0.5 marks."
                )
            else:
                concepts_explained.append("Balanced chemical equation")
                rationale = (
                    "Excellent answer! The student explained all stages of photosynthesis and "
                    "provided a fully balanced chemical equation."
                )

        elif "trigonometry" in question_text.lower() or "tan" in student_answer.lower():
            concepts_explained.append("Trigonometric ratios definition")
            if "tan" in student_answer.lower():
                concepts_explained.append("Tangential ratio (Opposite/Adjacent)")
            if "sqrt(3)" in student_answer.lower() or "1/3" in student_answer.lower() or "30" in student_answer.lower():
                concepts_explained.append("Values of standard angles (tan 30 degrees)")
            else:
                score -= 1.5
                missed_concepts.append("Trigonometric values evaluation")
            rationale = (
                "Very good application of height and distance calculations. The formula is correct "
                "and values are evaluated appropriately."
            )

        else:
            score = round(max_marks * 0.8, 1)
            concepts_explained = ["Basic definition and statement of topic"]
            missed_concepts = ["In-depth analysis of specific variables"]
            rationale = (
                "Conceptual explanation is sound. Student could score higher by adding a diagram "
                "or detailing calculations."
            )

        score = max(0.0, score)

        return {
            "score": score,
            "rationale": rationale,
            "missed_concepts": missed_concepts,
            "concepts_explained": concepts_explained,
        }
