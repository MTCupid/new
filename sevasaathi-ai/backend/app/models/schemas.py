from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any

class ActionChip(BaseModel):
    label: str
    action_type: str  # e.g., 'link', 'complaint_fill', 'document_checklist', 'scheme_quiz'
    payload: Dict[str, Any] = Field(default_factory=dict)

class ChatRequest(BaseModel):
    message: str
    language: str = "en"
    history: List[Dict[str, str]] = Field(default_factory=list)
    context_page: Optional[str] = None
    user_profile: Optional[Dict[str, Any]] = None

class ChatResponse(BaseModel):
    reply: str
    detected_intent: str
    suggested_actions: List[ActionChip] = Field(default_factory=list)
    language: str

class UserUpdate(BaseModel):
    name: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    state: Optional[str] = None
    district: Optional[str] = None
    preferred_language: Optional[str] = None
    income_bracket: Optional[str] = None
    occupation: Optional[str] = None
    age: Optional[int] = None

class ComplaintCreate(BaseModel):
    description_raw: str
    location: str
    image_url: Optional[str] = None
    category: Optional[str] = None

class ComplaintStatusUpdate(BaseModel):
    status: str
    note: str

class ProfileQuiz(BaseModel):
    age: int
    income_bracket: str
    occupation: str
    state: str
    family_status: str
