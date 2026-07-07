import os
import json
import uuid
import datetime
from fastapi import FastAPI, HTTPException, Depends, Query, Body
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Optional, Dict, Any

from app.config import DATABASE_URL
from app.db.connection import get_db_connection, init_db
from app.db.seed import seed_database
from app.models.schemas import (
    ChatRequest, ChatResponse, UserUpdate, ComplaintCreate, ComplaintStatusUpdate, ProfileQuiz
)
import app.services.ai_service as ai

app = FastAPI(title="SevaSaathi AI API", version="1.0.0")

# Enable CORS for frontend requests
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Startup handler to initialize and seed database
@app.on_event("startup")
def startup_event():
    init_db()
    # Check if services table is empty before seeding
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT COUNT(*) FROM services")
    count = cursor.fetchone()[0]
    conn.close()
    
    if count == 0:
        seed_database()
        print("Database initialized and seeded.")
    else:
        print("Database already contains data. Skipping initial seeding.")

@app.get("/")
def read_root():
    return {"name": "SevaSaathi AI API", "status": "running"}

# --- USER PROFILE ENDPOINTS ---

@app.get("/api/users/me")
def get_user_profile():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM users WHERE id = ?", ("user_123",))
    row = cursor.fetchone()
    conn.close()
    if not row:
        raise HTTPException(status_code=404, detail="User not found")
    return {"success": True, "data": dict(row)}

@app.patch("/api/users/me")
def update_user_profile(user_update: UserUpdate):
    conn = get_db_connection()
    cursor = conn.cursor()
    
    update_data = user_update.dict(exclude_unset=True)
    if not update_data:
        conn.close()
        return {"success": True, "message": "No changes requested"}
        
    set_clause = ", ".join([f"{key} = ?" for key in update_data.keys()])
    params = list(update_data.values())
    params.append("user_123") # hardcoded default user ID
    
    cursor.execute(f"UPDATE users SET {set_clause} WHERE id = ?", params)
    conn.commit()
    conn.close()
    
    return {"success": True, "data": update_data}

# --- SERVICES & DOCUMENTS ENDPOINTS ---

@app.get("/api/services")
def list_services(q: Optional[str] = None, category: Optional[str] = None):
    conn = get_db_connection()
    cursor = conn.cursor()
    
    query = "SELECT * FROM services WHERE 1=1"
    params = []
    
    if category:
        query += " AND category = ?"
        params.append(category)
        
    if q:
        query += " AND (name LIKE ? OR description_plain LIKE ?)"
        params.append(f"%{q}%")
        params.append(f"%{q}%")
        
    cursor.execute(query, params)
    rows = cursor.fetchall()
    
    services_list = []
    for row in rows:
        srv = dict(row)
        srv["required_documents"] = json.loads(srv["required_documents"])
        services_list.append(srv)
        
    conn.close()
    return {"success": True, "data": services_list}

@app.get("/api/services/{service_id}")
def get_service_detail(service_id: str):
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute("SELECT * FROM services WHERE id = ?", (service_id,))
    row = cursor.fetchone()
    if not row:
        conn.close()
        raise HTTPException(status_code=404, detail="Service not found")
        
    srv = dict(row)
    srv["required_documents"] = json.loads(srv["required_documents"])
    
    # Load document details
    docs_list = []
    if srv["required_documents"]:
        placeholders = ", ".join(["?"] * len(srv["required_documents"]))
        cursor.execute(f"SELECT * FROM documents WHERE id IN ({placeholders})", srv["required_documents"])
        doc_rows = cursor.fetchall()
        for doc_row in doc_rows:
            d = dict(doc_row)
            d["accepted_formats"] = json.loads(d["accepted_formats"])
            docs_list.append(d)
            
    srv["documents_details"] = docs_list
    conn.close()
    return {"success": True, "data": srv}

@app.get("/api/documents/{service_id}")
def get_documents_checklist(service_id: str):
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute("SELECT required_documents FROM services WHERE id = ?", (service_id,))
    row = cursor.fetchone()
    if not row:
        conn.close()
        raise HTTPException(status_code=404, detail="Service not found")
        
    doc_ids = json.loads(row["required_documents"])
    docs_list = []
    
    if doc_ids:
        placeholders = ", ".join(["?"] * len(doc_ids))
        cursor.execute(f"SELECT * FROM documents WHERE id IN ({placeholders})", doc_ids)
        doc_rows = cursor.fetchall()
        for doc_row in doc_rows:
            d = dict(doc_row)
            d["accepted_formats"] = json.loads(d["accepted_formats"])
            docs_list.append(d)
            
    conn.close()
    return {"success": True, "data": docs_list}

# --- CHAT ASSISTANT ENDPOINTS ---

@app.post("/api/chat")
def chat_assistant(request: ChatRequest):
    # Fetch user profile to inject as context
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM users WHERE id = ?", ("user_123",))
    user_row = cursor.fetchone()
    conn.close()
    
    user_profile = dict(user_row) if user_row else None
    
    response_data = ai.get_chat_response(
        message=request.message,
        history=request.history,
        language=request.language,
        context_page=request.context_page,
        user_profile=user_profile
    )
    
    # Save chat session in DB
    session_id = "session_123" # Simple session tracking
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Retrieve previous messages
    cursor.execute("SELECT messages FROM chat_sessions WHERE id = ?", (session_id,))
    row = cursor.fetchone()
    messages = []
    if row:
        messages = json.loads(row["messages"])
        
    # Append user and assistant messages
    messages.append({"role": "user", "content": request.message, "timestamp": datetime.datetime.utcnow().isoformat()})
    messages.append({
        "role": "assistant",
        "content": response_data.get("reply", ""),
        "detected_intent": response_data.get("detected_intent", "general_question"),
        "suggested_actions": response_data.get("suggested_actions", []),
        "timestamp": datetime.datetime.utcnow().isoformat()
    })
    
    cursor.execute('''
    INSERT OR REPLACE INTO chat_sessions (id, user_id, messages)
    VALUES (?, ?, ?)
    ''', (session_id, "user_123", json.dumps(messages)))
    
    conn.commit()
    conn.close()
    
    return {"success": True, "data": response_data}

# --- SCHEME ENGINE ENDPOINTS ---

@app.get("/api/schemes")
def list_all_schemes():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM schemes")
    rows = cursor.fetchall()
    schemes_list = [dict(row) for row in rows]
    conn.close()
    return {"success": True, "data": schemes_list}

@app.post("/api/schemes/recommend")
def recommend_schemes_endpoint(quiz: Optional[ProfileQuiz] = None):
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # If quiz profile provided, update user DB profile settings
    if quiz:
        cursor.execute('''
        UPDATE users
        SET age = ?, income_bracket = ?, occupation = ?
        WHERE id = ?
        ''', (quiz.age, quiz.income_bracket, quiz.occupation, "user_123"))
        conn.commit()
        
    # Fetch updated user profile
    cursor.execute("SELECT * FROM users WHERE id = ?", ("user_123",))
    user_row = cursor.fetchone()
    conn.close()
    
    user_profile = dict(user_row)
    ranked_schemes = ai.recommend_schemes(user_profile)
    
    return {"success": True, "data": ranked_schemes}

# --- COMPLAINT ENDPOINTS ---

@app.get("/api/complaints")
def list_complaints():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM complaints ORDER BY created_at DESC")
    rows = cursor.fetchall()
    
    complaints_list = []
    for row in rows:
        comp = dict(row)
        comp["status_history"] = json.loads(comp["status_history"])
        complaints_list.append(comp)
        
    conn.close()
    return {"success": True, "data": complaints_list}

@app.get("/api/complaints/{complaint_id}")
def get_complaint_detail(complaint_id: str):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM complaints WHERE id = ?", (complaint_id,))
    row = cursor.fetchone()
    conn.close()
    
    if not row:
        raise HTTPException(status_code=404, detail="Complaint not found")
        
    comp = dict(row)
    comp["status_history"] = json.loads(comp["status_history"])
    return {"success": True, "data": comp}

@app.post("/api/complaints")
def create_complaint(complaint: ComplaintCreate):
    # Call AI draft service to structure raw text
    ai_draft = ai.generate_complaint_draft(complaint.description_raw)
    
    comp_id = f"comp_{uuid.uuid4().hex[:6]}"
    category = complaint.category or ai_draft["category"]
    
    initial_history = [{
        "status": "Submitted",
        "timestamp": datetime.datetime.utcnow().isoformat() + "Z",
        "note": "Complaint generated by SevaSaathi AI and submitted to department."
    }]
    
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('''
    INSERT INTO complaints (id, user_id, category, description_raw, description_ai_generated, location, image_url, status, status_history)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    ''', (
        comp_id, "user_123", category, complaint.description_raw,
        ai_draft["description_ai_generated"], complaint.location,
        complaint.image_url, "Submitted", json.dumps(initial_history)
    ))
    conn.commit()
    
    # Retrieve the newly inserted complaint
    cursor.execute("SELECT * FROM complaints WHERE id = ?", (comp_id,))
    row = cursor.fetchone()
    conn.close()
    
    inserted_comp = dict(row)
    inserted_comp["status_history"] = json.loads(inserted_comp["status_history"])
    
    return {"success": True, "data": inserted_comp}

@app.patch("/api/complaints/{complaint_id}/status")
def update_complaint_status(complaint_id: str, payload: ComplaintStatusUpdate):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM complaints WHERE id = ?", (complaint_id,))
    row = cursor.fetchone()
    if not row:
        conn.close()
        raise HTTPException(status_code=404, detail="Complaint not found")
        
    comp = dict(row)
    history = json.loads(comp["status_history"])
    
    # Append new status state
    history.append({
        "status": payload.status,
        "timestamp": datetime.datetime.utcnow().isoformat() + "Z",
        "note": payload.note
    })
    
    cursor.execute('''
    UPDATE complaints
    SET status = ?, status_history = ?
    WHERE id = ?
    ''', (payload.status, json.dumps(history), complaint_id))
    
    conn.commit()
    conn.close()
    return {"success": True, "message": f"Status updated to {payload.status}"}
