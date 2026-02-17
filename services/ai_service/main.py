import asyncio
import os

import httpx
from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI(title="ai-service")

HF_API_URL = os.getenv(
    "HF_API_URL",
    "https://router.huggingface.co/hf-inference/models/valhalla/distilbart-mnli-12-1",
)
HF_TOKEN = os.getenv("HF_TOKEN", "")


class AnalyzeRequest(BaseModel):
    text: str


def keyword_fallback_label(text: str) -> str:
    lowered = text.lower()

    critical_keywords = {
        "fire", "explosion", "collapsed", "collapse", "electrocution", "shock",
        "live wire", "gas leak", "flood", "sinkhole", "accident", "ambulance",
        "sewage overflow", "chemical", "critical", "emergency", "danger",
    }
    minor_keywords = {
        "garbage", "litter", "noise", "streetlight", "light flicker",
        "small pothole", "minor", "annoyance", "nuisance", "slow drain",
    }

    if any(k in lowered for k in critical_keywords):
        return "Critical Danger"
    if any(k in lowered for k in minor_keywords):
        return "Minor Nuisance"
    return "Moderate Issue"


@app.post("/internal/analyze")
async def analyze_urgency(request: AnalyzeRequest):
    text = request.text.strip()
    if not text:
        return {"urgency": "Moderate Issue"}

    payload = {
        "inputs": text,
        "parameters": {
            "candidate_labels": [
                "Critical Danger",
                "Moderate Issue",
                "Minor Nuisance",
            ],
            "multi_label": False,
        },
    }

    headers = {}
    if HF_TOKEN:
        headers["Authorization"] = f"Bearer {HF_TOKEN}"

    for _ in range(3):
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                response = await client.post(HF_API_URL, json=payload, headers=headers)
                if response.status_code == 200:
                    result = response.json()
                    if isinstance(result, list):
                        result = result[0]

                    if isinstance(result, dict) and "error" in result:
                        break
                    if "labels" in result and result["labels"]:
                        return {"urgency": result["labels"][0]}
                    if "label" in result:
                        return {"urgency": result["label"]}
                    break

                if response.status_code == 503:
                    await asyncio.sleep(5)
                    continue
                break
        except Exception:
            break

    # Deterministic fallback prevents unlabeled records when external AI is down.
    return {"urgency": keyword_fallback_label(text)}


@app.get("/internal/health")
async def health():
    return {"ok": True, "service": "ai-service"}
