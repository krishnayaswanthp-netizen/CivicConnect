from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI(title="notification-service")


class Issue(BaseModel):
    sector: str
    description: str
    duration: str
    address_text: str
    lat: float
    lng: float
    reporter_name: str
    reporter_email: str
    reporter_phone: str
    region: str
    image_url: str | None = None


class NotificationRequest(BaseModel):
    issue: Issue
    ai_urgency: str


@app.post("/internal/notify")
async def send_email_notification(payload: NotificationRequest):
    if payload.ai_urgency != "Critical Danger":
        return {"status": "skipped", "reason": "non-critical"}

    issue = payload.issue
    subject = f"CRITICAL ALERT: {issue.sector} Issue in {issue.region}"
    body = f"""
GOVERNMENT REPORTING SYSTEM
---------------------------
Severity: {payload.ai_urgency}
Sector: {issue.sector}
Region: {issue.region}

Issue: {issue.description}
Duration: {issue.duration}
Location: {issue.address_text} (Lat: {issue.lat}, Lng: {issue.lng})

Reported By: {issue.reporter_name} ({issue.reporter_phone})
"""

    print(f"\n[EMAIL SENT to {issue.reporter_email}]\nSubject: {subject}\n{body}\n")
    return {"status": "sent"}


@app.get("/internal/health")
async def health():
    return {"ok": True, "service": "notification-service"}
