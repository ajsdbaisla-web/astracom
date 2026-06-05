"""
Google Cloud Vision API client bootstrap.

Supports:
  1. GOOGLE_CLOUD_CREDENTIALS_JSON — full service-account JSON (Render / Vercel / Railway)
  2. GOOGLE_APPLICATION_CREDENTIALS — path to service-account JSON file (local dev)
  3. GOOGLE_CLOUD_PROJECT — optional override when using JSON env var
"""
import json
import os
import tempfile
from pathlib import Path
from typing import Any, Dict, Optional, Tuple

from google.cloud import vision


def _backend_dir() -> Path:
    return Path(__file__).resolve().parent.parent


def _resolve_credentials_path(path: str) -> Optional[str]:
    if os.path.isabs(path) and os.path.isfile(path):
        return path

    for candidate in (Path(path), _backend_dir() / path, _backend_dir().parent / path):
        if candidate.is_file():
            return str(candidate.resolve())
    return None


def _materialize_credentials_from_env() -> Optional[str]:
    """Write GOOGLE_CLOUD_CREDENTIALS_JSON to a temp file and return its path."""
    raw = os.getenv("GOOGLE_CLOUD_CREDENTIALS_JSON", "").strip()
    if not raw:
        return None

    try:
        payload = json.loads(raw)
    except json.JSONDecodeError as exc:
        raise ValueError(f"GOOGLE_CLOUD_CREDENTIALS_JSON is not valid JSON: {exc}") from exc

    if payload.get("type") != "service_account":
        raise ValueError("GOOGLE_CLOUD_CREDENTIALS_JSON must be a service account key JSON.")

    handle = tempfile.NamedTemporaryFile(mode="w", suffix=".json", delete=False, encoding="utf-8")
    json.dump(payload, handle)
    handle.close()
    return handle.name


def setup_google_credentials() -> Tuple[Optional[str], Optional[str], str]:
    """
    Configure process env for Google client libraries.

    Returns:
        (credentials_path, project_id, source)
        source is one of: json_env | file | none
    """
    json_path = _materialize_credentials_from_env()
    if json_path:
        os.environ["GOOGLE_APPLICATION_CREDENTIALS"] = json_path
        try:
            with open(json_path, encoding="utf-8") as fh:
                project_id = json.load(fh).get("project_id")
        except OSError:
            project_id = None
        return json_path, project_id or os.getenv("GOOGLE_CLOUD_PROJECT"), "json_env"

    cred_path = os.getenv("GOOGLE_APPLICATION_CREDENTIALS", "").strip()
    if cred_path:
        resolved = _resolve_credentials_path(cred_path)
        if not resolved:
            raise FileNotFoundError(
                f"GOOGLE_APPLICATION_CREDENTIALS file not found: {cred_path}"
            )
        os.environ["GOOGLE_APPLICATION_CREDENTIALS"] = resolved
        try:
            with open(resolved, encoding="utf-8") as fh:
                project_id = json.load(fh).get("project_id")
        except OSError:
            project_id = None
        return resolved, project_id or os.getenv("GOOGLE_CLOUD_PROJECT"), "file"

    return None, os.getenv("GOOGLE_CLOUD_PROJECT"), "none"


def create_vision_client() -> Tuple[Optional[vision.ImageAnnotatorClient], Dict[str, Any]]:
    """Create an ImageAnnotatorClient or return (None, status dict) in demo mode."""
    status: Dict[str, Any] = {
        "enabled": False,
        "mode": "demo",
        "project_id": None,
        "credentials_source": "none",
        "error": None,
    }

    try:
        cred_path, project_id, source = setup_google_credentials()
        status["credentials_source"] = source
        status["project_id"] = project_id

        if not cred_path:
            status["error"] = (
                "Set GOOGLE_APPLICATION_CREDENTIALS (file path) or "
                "GOOGLE_CLOUD_CREDENTIALS_JSON (service account JSON)."
            )
            return None, status

        client = vision.ImageAnnotatorClient()
        status["enabled"] = True
        status["mode"] = "google_cloud_vision"
        return client, status
    except Exception as exc:
        status["error"] = str(exc)
        return None, status
