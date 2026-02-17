from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import Optional
import asyncpg
import os
import httpx 
import asyncio 
import smtplib
from email.mime.text import MIMEText

app = FastAPI()
DATABASE_URL = os.getenv("DATABASE_URL")

# --- CONFIGURATION ---
HF_API_URL = "https://router.huggingface.co/hf-inference/models/valhalla/distilbart-mnli-12-1"
HF_TOKEN = os.getenv("HF_TOKEN")

# EMAIL CONFIG (Replace with your details later for real emails)
SMTP_SERVER = "smtp.gmail.com"
SMTP_PORT = 587
SENDER_EMAIL = "your-email@gmail.com" 
SENDER_PASSWORD = "your-app-password" 

class Issue(BaseModel):
    # Step 1: Sector
    sector: str 
    # Step 2: Issue (Description)
    description: str
    # Step 3: Duration
    duration: str
    # Step 4: Address
    address_text: str
    lat: float
    lng: float
    # Step 5: Admin/Reporter Details
    reporter_name: str
    reporter_email: str
    reporter_phone: str
    region: str
    # Extra
    image_url: Optional[str] = None

# --- EMAIL NOTIFICATION SYSTEM ---
def send_email_notification(issue: Issue, ai_urgency: str):
    if ai_urgency != "Critical Danger":
        return # Only email for critical issues to avoid spam

    subject = f"🚨 CRITICAL ALERT: {issue.sector} Issue in {issue.region}"
    body = f"""
    GOVERNMENT REPORTING SYSTEM
    ---------------------------
    Severity: {ai_urgency}
    Sector: {issue.sector}
    Region: {issue.region}
    
    Issue: {issue.description}
    Duration: {issue.duration}
    Location: {issue.address_text} (Lat: {issue.lat}, Lng: {issue.lng})
    
    Reported By: {issue.reporter_name} ({issue.reporter_phone})
    """
    
    # Mock Email for now (Prints to console)
    print(f"\n📨 [EMAIL SENT to {issue.reporter_email}]\nSubject: {subject}\n{body}\n")

# --- AI ANALYSIS ---
async def analyze_urgency(text: str):
    payload = {
        "inputs": text,
        "parameters": {"candidate_labels": ["Critical Danger", "Moderate Issue", "Minor Nuisance"]}
    }
    
    headers = {}
    if HF_TOKEN:
        headers["Authorization"] = f"Bearer {HF_TOKEN}"

    for attempt in range(3):
        try:
            async with httpx.AsyncClient() as client:
                response = await client.post(HF_API_URL, json=payload, headers=headers, timeout=10.0)
                if response.status_code == 200:
                    result = response.json()
                    if isinstance(result, list): result = result[0]
                    
                    if 'labels' in result: return result['labels'][0]
                    elif 'label' in result: return result['label']
                    else: break
                elif response.status_code == 503:
                    await asyncio.sleep(5)
                    continue
                else: break     
        except Exception: break
            
    return "Pending Analysis"

# --- DATABASE STARTUP ---
@app.on_event("startup")
async def startup():
    conn = await asyncpg.connect(DATABASE_URL)
    
    # Create Table with NEW FIELDS
    await conn.execute('''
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
    ''')

    # Patch for existing tables to add new columns
    new_columns = [
        "sector TEXT", "duration TEXT", "address_text TEXT", 
        "reporter_name TEXT", "reporter_email TEXT", "reporter_phone TEXT", "region TEXT"
    ]
    for col in new_columns:
        try:
            await conn.execute(f"ALTER TABLE issues ADD COLUMN IF NOT EXISTS {col}")
        except Exception: pass
        
    await conn.close()
    print("🚀 System Online: Database Schema Updated.")

# --- API ENDPOINTS ---
@app.post("/api/report")
async def report_issue(issue: Issue):
    # 1. AI Analysis
    ai_urgency = await analyze_urgency(issue.description)
    
    # 2. Save to DB AND Get ID (The Fix)
    conn = await asyncpg.connect(DATABASE_URL)
    row = await conn.fetchrow('''
        INSERT INTO issues(sector, description, duration, address_text, lat, lng, reporter_name, reporter_email, reporter_phone, region, image_url, urgency) 
        VALUES($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
        RETURNING id
    ''', issue.sector, issue.description, issue.duration, issue.address_text, issue.lat, issue.lng, 
       issue.reporter_name, issue.reporter_email, issue.reporter_phone, issue.region, issue.image_url, ai_urgency)
    await conn.close()
    
    real_id = row['id'] # Capture the real ID
    
    # 3. Send Email
    send_email_notification(issue, ai_urgency)
    
    return {"status": "success", "message": f"Report Sent. Severity: {ai_urgency}", "ticket_id": real_id}

@app.get("/api/issues")
async def get_issues():
    conn = await asyncpg.connect(DATABASE_URL)
    rows = await conn.fetch('SELECT * FROM issues ORDER BY id DESC')
    await conn.close()
    return [dict(row) for row in rows]
