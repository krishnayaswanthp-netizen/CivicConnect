import os
import asyncio
from typing import Optional

import asyncpg
import httpx
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

app = FastAPI(title="report-service")

DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://user:password@db/civic_db")
AI_SERVICE_URL = os.getenv("AI_SERVICE_URL", "http://ai-service:8000")
NOTIFICATION_SERVICE_URL = os.getenv("NOTIFICATION_SERVICE_URL", "http://notification-service:8000")


class Issue(BaseModel):
    sector: str = Field(min_length=2, max_length=120)
    description: str = Field(min_length=5, max_length=2000)
    duration: str = Field(min_length=2, max_length=120)
    address_text: str = Field(min_length=3, max_length=500)
    lat: float
    lng: float
    reporter_name: str = Field(min_length=2, max_length=150)
    reporter_email: str = Field(min_length=5, max_length=200)
    reporter_phone: str = Field(min_length=5, max_length=40)
    region: str = Field(min_length=2, max_length=120)
    image_url: Optional[str] = Field(default=None, max_length=3_000_000)


class AnalyzeResponse(BaseModel):
    urgency: str


async def ensure_schema() -> None:
    conn = await asyncpg.connect(DATABASE_URL)
    try:
        await conn.execute(
            '''
            CREATE TABLE IF NOT EXISTS issues (
                id SERIAL PRIMARY KEY,
                sector TEXT,
                description TEXT,
                duration TEXT,
                address_text TEXT,
                lat DOUBLE PRECISION,
                lng DOUBLE PRECISION,
                reporter_name TEXT,
                reporter_email TEXT,
                reporter_phone TEXT,
                region TEXT,
                image_url TEXT,
                status TEXT DEFAULT 'Open',
                urgency TEXT DEFAULT 'Unverified',
                created_at TIMESTAMP DEFAULT NOW()
            )
            '''
        )

        new_columns = [
            "sector TEXT",
            "duration TEXT",
            "address_text TEXT",
            "reporter_name TEXT",
            "reporter_email TEXT",
            "reporter_phone TEXT",
            "region TEXT",
        ]
        for col in new_columns:
            await conn.execute(f"ALTER TABLE issues ADD COLUMN IF NOT EXISTS {col}")
    finally:
        await conn.close()


@app.on_event("startup")
async def startup() -> None:
    await ensure_schema()


async def get_urgency(description: str) -> str:
    payload = {"text": description}
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.post(f"{AI_SERVICE_URL}/internal/analyze", json=payload)
            response.raise_for_status()
            data = AnalyzeResponse(**response.json())
            return data.urgency
    except Exception:
        return "Moderate Issue"


async def send_notification(issue: Issue, ai_urgency: str) -> None:
    payload = {"issue": issue.model_dump(), "ai_urgency": ai_urgency}
    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            await client.post(f"{NOTIFICATION_SERVICE_URL}/internal/notify", json=payload)
    except Exception:
        pass


@app.post("/api/report")
async def report_issue(issue: Issue):
    if issue.lat == 0 and issue.lng == 0:
        raise HTTPException(status_code=400, detail="Location is required")
    if not (-90 <= issue.lat <= 90) or not (-180 <= issue.lng <= 180):
        raise HTTPException(status_code=400, detail="Invalid coordinates")
    if issue.image_url and not (
        issue.image_url.startswith("data:image/")
        or issue.image_url.startswith("http://")
        or issue.image_url.startswith("https://")
    ):
        raise HTTPException(status_code=400, detail="Invalid image format")

    ai_urgency = await get_urgency(issue.description)

    conn = await asyncpg.connect(DATABASE_URL)
    try:
        row = await conn.fetchrow(
            '''
            INSERT INTO issues(
                sector, description, duration, address_text, lat, lng,
                reporter_name, reporter_email, reporter_phone, region,
                image_url, urgency
            )
            VALUES($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
            RETURNING id
            ''',
            issue.sector,
            issue.description,
            issue.duration,
            issue.address_text,
            issue.lat,
            issue.lng,
            issue.reporter_name,
            issue.reporter_email,
            issue.reporter_phone,
            issue.region,
            issue.image_url,
            ai_urgency,
        )
    finally:
        await conn.close()

    asyncio.create_task(send_notification(issue, ai_urgency))

    return {
        "status": "success",
        "message": f"Report Sent. Severity: {ai_urgency}",
        "ticket_id": row["id"],
    }


@app.get("/internal/health")
async def health():
    return {"ok": True, "service": "report-service"}
