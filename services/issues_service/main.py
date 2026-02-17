import os

import asyncpg
from fastapi import FastAPI

app = FastAPI(title="issues-service")

DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://user:password@db/civic_db")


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
    finally:
        await conn.close()


@app.on_event("startup")
async def startup() -> None:
    await ensure_schema()


@app.get("/api/issues")
async def get_issues():
    conn = await asyncpg.connect(DATABASE_URL)
    try:
        rows = await conn.fetch(
            """
            SELECT
                id,
                sector,
                description,
                duration,
                address_text,
                lat,
                lng,
                region,
                image_url,
                status,
                urgency,
                created_at
            FROM issues
            ORDER BY id DESC
            """
        )
    finally:
        await conn.close()

    return [dict(row) for row in rows]


@app.get("/internal/health")
async def health():
    return {"ok": True, "service": "issues-service"}
