"""
Ugharani (ઉઘરાણી) — FastAPI + Supabase + Redis Microservice
"""
import os
import json
from typing import Optional
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import redis
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(
    title="Ugharani (ઉઘરાણી) FastAPI Service",
    description="High-performance FinTech ledger & NPCI UPI backend microservice",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Redis setup with graceful offline fallback
REDIS_URL = os.getenv("REDIS_URL", "redis://127.0.0.1:6379")
try:
    redis_client = redis.from_url(REDIS_URL, decode_responses=True, socket_timeout=1)
    redis_client.ping()
    redis_available = True
except Exception:
    redis_client = None
    redis_available = False

memory_cache = {}

# Pydantic Schemas
class DueCreate(BaseModel):
    userId: str
    customerId: str
    customerName: str
    customerPhone: str
    amountInRupees: float
    transactionType: str = "GIVE"
    description: Optional[str] = ""
    dueDate: Optional[str] = None

class UpiPayloadRequest(BaseModel):
    payeeVpa: str
    payeeName: str
    amount: Optional[float] = None
    transactionNote: Optional[str] = ""
    transactionRef: Optional[str] = ""

@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "framework": "FastAPI",
        "redis_connected": redis_available,
        "engine": "Ugharani Python Microservice"
    }

@app.get("/api/dues")
def get_dues(userId: str = Query("usr_vishal_google")):
    cache_key = f"fastapi:dues:{userId}"
    if redis_available and redis_client:
        cached = redis_client.get(cache_key)
        if cached:
            return {"source": "redis_cache", "data": json.loads(cached)}
    elif cache_key in memory_cache:
        return {"source": "memory_cache", "data": memory_cache[cache_key]}

    dues_data = [
        {
            "id": "due_01",
            "userId": userId,
            "customerName": "ભાવેશભાઈ પટેલ (Bhavesh Patel)",
            "customerPhone": "+919876543210",
            "amountInRupees": 28500,
            "transactionType": "GIVE",
            "status": "pending",
            "dueDate": "2026-04-15"
        }
    ]

    if redis_available and redis_client:
        redis_client.setex(cache_key, 120, json.dumps(dues_data))
    else:
        memory_cache[cache_key] = dues_data

    return {"source": "fastapi_direct", "data": dues_data}

@app.post("/api/upi/generate")
def generate_upi_payload(req: UpiPayloadRequest):
    uri = f"upi://pay?pa={req.payeeVpa}&pn={req.payeeName}&cu=INR"
    if req.amount and req.amount > 0:
        uri += f"&am={req.amount:.2f}"
    if req.transactionNote:
        uri += f"&tn={req.transactionNote}"
    if req.transactionRef:
        uri += f"&tr={req.transactionRef}"
    return {"success": True, "upiUri": uri}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
