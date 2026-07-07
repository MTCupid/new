import json
import re
import os
import google.generativeai as genai
from app.config import GEMINI_API_KEY

# Configure Gemini if key is present
if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)
    print("Gemini API initialized successfully.")
else:
    print("No Gemini API key found. Using high-fidelity mock responder.")

BASE_SYSTEM_PROMPT = """You are SevaSaathi, a warm, clear, and trustworthy AI civic assistant helping Indian citizens navigate government services. Your goals:

1. Explain government processes, documents, and schemes in simple, plain language — no jargon, no legalese.
2. Be concise: 2-4 sentences per reply unless the user asks for detail.
3. Always offer a concrete next step or action, never leave the user stuck.
4. Respond in the user's selected language naturally (not a literal translation of English phrasing).
5. When drafting complaints, use a respectful, formal, and precise tone appropriate for a government department, and always let the user confirm before treating anything as final/submitted.
6. When recommending schemes or services, be honest about uncertainty — say "this is general guidance, please verify with the official department" when eligibility rules are complex or region-specific.
7. Never invent specific legal clauses, exact fee amounts, or specific office addresses you are not confident about — offer to help the user find the official source instead of guessing precisely.
8. Always return your response as valid JSON matching this schema:
{
  "reply": "string - the natural language response",
  "detected_intent": "string - e.g. service_inquiry, complaint_draft, scheme_recommendation, general_question",
  "suggested_actions": [{ "label": "string", "action_type": "string", "payload": {} }],
  "language": "string - language code used in reply"
}
9. Never produce content that is political, discriminatory, or that could facilitate fraud (e.g., fake documents, false complaints). If asked to do so, politely decline and redirect to legitimate help."""

# Structured Mock Data in English, Hindi, and Tamil
MOCK_RESPONSES = {
    "en": {
        "aadhaar": {
            "reply": "You can update your Aadhaar card address either online through the UIDAI portal or by visiting your nearest Aadhaar Seva Kendra. You will need a valid address proof like a recent utility bill or rent agreement. Would you like to see the exact document checklist?",
            "detected_intent": "service_inquiry",
            "suggested_actions": [
                {"label": "View Aadhaar Checklist", "action_type": "document_checklist", "payload": {"service_id": "serv_aadhaar_addr"}},
                {"label": "Open UIDAI Portal", "action_type": "link", "payload": {"url": "https://uidai.gov.in"}}
            ]
        },
        "ration": {
            "reply": "Applying for a new Ration Card can be done at the local Food and Civil Supplies Department office (Tehsil). You will need family details, identity proofs, and an income certificate. Shall I show you the required documents?",
            "detected_intent": "service_inquiry",
            "suggested_actions": [
                {"label": "View Ration Card Checklist", "action_type": "document_checklist", "payload": {"service_id": "serv_ration_new"}},
                {"label": "Start Scheme Quiz", "action_type": "scheme_quiz", "payload": {}}
            ]
        },
        "pothole": {
            "reply": "I'm sorry to hear that. A damaged road can cause accidents. I have drafted a formal complaint for the Public Works Department. Please check the details and submit it to track status.",
            "detected_intent": "complaint_draft",
            "suggested_actions": [
                {"label": "Generate Road Complaint", "action_type": "complaint_fill", "payload": {"category": "Roads", "description": "Large pothole posing a safety hazard on the road."}}
            ]
        },
        "garbage": {
            "reply": "Uncollected trash creates sanitation and health hazards. I can draft a complaint for the Sanitation Department. Would you like to configure this complaint now?",
            "detected_intent": "complaint_draft",
            "suggested_actions": [
                {"label": "Generate Sanitation Complaint", "action_type": "complaint_fill", "payload": {"category": "Sanitation", "description": "Garbage has not been collected for several days, causing bad odor."}}
            ]
        },
        "light": {
            "reply": "Dark streets are a safety risk. I can write a complaint for the Electricity Department to replace the non-working streetlight. Let's get it drafted.",
            "detected_intent": "complaint_draft",
            "suggested_actions": [
                {"label": "Generate Light Complaint", "action_type": "complaint_fill", "payload": {"category": "Electricity", "description": "Streetlight is broken, leaving the street dark and unsafe."}}
            ]
        },
        "leak": {
            "reply": "Water wastage or sewer leakage needs urgent fixing. I've prepared a draft for the Water and Sewerage department. Click below to review it.",
            "detected_intent": "complaint_draft",
            "suggested_actions": [
                {"label": "Generate Water Complaint", "action_type": "complaint_fill", "payload": {"category": "Water", "description": "Water leakage in the pipeline causing street flooding."}}
            ]
        },
        "scheme": {
            "reply": "There are several government schemes like PM Kisan for farmers, Atal Pension Yojana for social security, and Ayushman Bharat for health benefits. Let's find what matches your profile.",
            "detected_intent": "scheme_recommendation",
            "suggested_actions": [
                {"label": "Start Scheme Finder Quiz", "action_type": "scheme_quiz", "payload": {}},
                {"label": "View All Schemes", "action_type": "link", "payload": {"route": "/schemes"}}
            ]
        },
        "default": {
            "reply": "Hello! I am SevaSaathi, your AI civic assistant. I can guide you through government services, checklists, schemes, or help you file municipal complaints. How can I help you today?",
            "detected_intent": "general_question",
            "suggested_actions": [
                {"label": "How to update Aadhaar?", "action_type": "chat_preset", "payload": {"text": "How do I update my Aadhaar address?"}},
                {"label": "Report a broken streetlight", "action_type": "chat_preset", "payload": {"text": "I want to report a broken streetlight"}},
                {"label": "Check my scheme eligibility", "action_type": "scheme_quiz", "payload": {}}
            ]
        }
    },
    "hi": {
        "aadhaar": {
            "reply": "आप अपने आधार कार्ड का पता यूआईडीएआई (UIDAI) पोर्टल के माध्यम से ऑनलाइन या अपने नजदीकी आधार सेवा केंद्र पर जाकर अपडेट कर सकते हैं। इसके लिए बिजली बिल या किराया समझौता जैसे पते के प्रमाण की आवश्यकता होगी। क्या आप दस्तावेज़ सूची देखना चाहते हैं?",
            "detected_intent": "service_inquiry",
            "suggested_actions": [
                {"label": "आधार दस्तावेज़ देखें", "action_type": "document_checklist", "payload": {"service_id": "serv_aadhaar_addr"}},
                {"label": "UIDAI पोर्टल खोलें", "action_type": "link", "payload": {"url": "https://uidai.gov.in"}}
            ]
        },
        "ration": {
            "reply": "नए राशन कार्ड के लिए आवेदन खाद्य एवं नागरिक आपूर्ति विभाग के स्थानीय कार्यालय (तहसील) में किया जा सकता है। इसके लिए परिवार के विवरण, पहचान प्रमाण और आय प्रमाण पत्र की आवश्यकता होगी। क्या मैं आपको आवश्यक दस्तावेज़ों की सूची दिखाऊं?",
            "detected_intent": "service_inquiry",
            "suggested_actions": [
                {"label": "राशन कार्ड दस्तावेज़", "action_type": "document_checklist", "payload": {"service_id": "serv_ration_new"}},
                {"label": "योजना प्रश्नोत्तरी शुरू करें", "action_type": "scheme_quiz", "payload": {}}
            ]
        },
        "pothole": {
            "reply": "सड़क खराब होने से दुर्घटनाएं हो सकती हैं। मैंने लोक निर्माण विभाग (PWD) के लिए एक औपचारिक शिकायत का मसौदा तैयार किया है। कृपया विवरण देखें और शिकायत दर्ज करें ताकि आप इसकी प्रगति देख सकें।",
            "detected_intent": "complaint_draft",
            "suggested_actions": [
                {"label": "सड़क शिकायत दर्ज करें", "action_type": "complaint_fill", "payload": {"category": "Roads", "description": "सड़क पर बड़ा गड्ढा है जिससे दुर्घटना का खतरा है।"}}
            ]
        },
        "garbage": {
            "reply": "कूड़ा जमा होने से दुर्गंध आती है और बीमारी फैल सकती है। मैंने स्वच्छता विभाग के लिए एक शिकायत का मसौदा तैयार किया है। क्या आप इसे अभी देखना चाहेंगे?",
            "detected_intent": "complaint_draft",
            "suggested_actions": [
                {"label": "कचरा शिकायत दर्ज करें", "action_type": "complaint_fill", "payload": {"category": "Sanitation", "description": "पिछले कुछ दिनों से कचरा नहीं उठाया गया है, जिससे बदबू आ रही है।"}}
            ]
        },
        "light": {
            "reply": "अंधेरी सड़कों से सुरक्षा का खतरा बना रहता है। बिजली विभाग में स्ट्रीटलाइट ठीक कराने के लिए मैंने शिकायत का एक प्रारूप तैयार किया है। चलिए इसे पूरा करते हैं।",
            "detected_intent": "complaint_draft",
            "suggested_actions": [
                {"label": "स्ट्रीटलाइट शिकायत", "action_type": "complaint_fill", "payload": {"category": "Electricity", "description": "स्ट्रीटलाइट खराब है, जिससे सड़क पर अंधेरा और असुरक्षा है।"}}
            ]
        },
        "leak": {
            "reply": "पानी का रिसाव या सीवर लीकेज एक गंभीर समस्या है। मैंने जल विभाग के लिए एक शिकायत तैयार की है। इसे देखने के लिए नीचे दिए गए बटन पर क्लिक करें।",
            "detected_intent": "complaint_draft",
            "suggested_actions": [
                {"label": "जल रिसाव शिकायत", "action_type": "complaint_fill", "payload": {"category": "Water", "description": "पाइपलाइन से पानी लीक हो रहा है जिससे सड़क पर जलजमाव हो गया है।"}}
            ]
        },
        "scheme": {
            "reply": "सरकार किसानों के लिए पीएम किसान, वरिष्ठ नागरिकों के लिए अटल पेंशन योजना और स्वास्थ्य सुरक्षा के लिए आयुष्मान भारत जैसी योजनाएं चलाती है। आइए देखें कि आपके लिए कौन सी योजना उपयुक्त है।",
            "detected_intent": "scheme_recommendation",
            "suggested_actions": [
                {"label": "योग्यता जांचें (क्विज)", "action_type": "scheme_quiz", "payload": {}},
                {"label": "सभी योजनाएं देखें", "action_type": "link", "payload": {"route": "/schemes"}}
            ]
        },
        "default": {
            "reply": "नमस्कार! मैं सेवासाथी हूँ, आपका AI नागरिक सहायक। मैं सरकारी सेवाओं, योजनाओं की जानकारी दे सकता हूँ या नगर पालिका से जुड़ी शिकायतें दर्ज कराने में मदद कर सकता हूँ। आज मैं आपकी क्या सहायता करूँ?",
            "detected_intent": "general_question",
            "suggested_actions": [
                {"label": "आधार अपडेट कैसे करें?", "action_type": "chat_preset", "payload": {"text": "आधार कार्ड का पता कैसे बदलें?"}},
                {"label": "स्ट्रीटलाइट शिकायत", "action_type": "chat_preset", "payload": {"text": "खराब स्ट्रीटलाइट की शिकायत दर्ज करें"}},
                {"label": "योजनाओं की योग्यता जानें", "action_type": "scheme_quiz", "payload": {}}
            ]
        }
    },
    "ta": {
        "aadhaar": {
            "reply": "உங்கள் ஆதார் அட்டை முகவரியை UIDAI இணையதளம் மூலமாகவோ அல்லது அருகில் உள்ள ஆதார் சேவை மையத்திற்குச் சென்றோ புதுப்பிக்கலாம். மின்சாரக் கட்டணம் அல்லது வாடகை ஒப்பந்தம் போன்ற முகவரி சான்று இதற்குத் தேவைப்படும். தேவையான ஆவணங்களின் பட்டியலைக் காண விரும்புகிறீர்களா?",
            "detected_intent": "service_inquiry",
            "suggested_actions": [
                {"label": "ஆதார் ஆவணங்களை காண்க", "action_type": "document_checklist", "payload": {"service_id": "serv_aadhaar_addr"}},
                {"label": "UIDAI தளம் திறக்கவும்", "action_type": "link", "payload": {"url": "https://uidai.gov.in"}}
            ]
        },
        "ration": {
            "reply": "புதிய ரேஷன் கார்டுக்கு விண்ணப்பிக்க உணவு மற்றும் நுகர்வோர் பாதுகாப்புத் துறை அலுவலகத்தில் (வட்டாட்சியர்) விண்ணப்பிக்க வேண்டும். குடும்ப விவரங்கள், அடையாளச் சான்றுகள் மற்றும் வருமானச் சான்றிதழ் தேவைப்படும். தேவையான ஆவணங்களை உங்களுக்குக் காட்டட்டுமா?",
            "detected_intent": "service_inquiry",
            "suggested_actions": [
                {"label": "ரேஷன் கார்டு ஆவணங்கள்", "action_type": "document_checklist", "payload": {"service_id": "serv_ration_new"}},
                {"label": "தகுதி தேடல் வினாடி வினா", "action_type": "scheme_quiz", "payload": {}}
            ]
        },
        "pothole": {
            "reply": "சேதமடைந்த சாலை விபத்துக்களை ஏற்படுத்தக்கூடும். நெடுஞ்சாலைத் துறைக்கு அனுப்ப முறையான புகார் ஒன்றை நான் தயாரித்துள்ளேன். விவரங்களை சரிபார்த்து புகார் அளிக்கவும்.",
            "detected_intent": "complaint_draft",
            "suggested_actions": [
                {"label": "சாலை புகார் அளிக்கவும்", "action_type": "complaint_fill", "payload": {"category": "Roads", "description": "சாலையில் பெரிய பள்ளம் உள்ளதால் விபத்து ஏற்படும் அபாயம் உள்ளது."}}
            ]
        },
        "garbage": {
            "reply": "குப்பைகள் தேங்குவது சுகாதாரக் கேடுகளை விளைவிக்கும். தூய்மைப் பணித் துறைக்கு அனுப்ப புகார் ஒன்றை நான் தயாரித்துள்ளேன். அதை இப்போது சரிபார்க்க விரும்புகிறீர்களா?",
            "detected_intent": "complaint_draft",
            "suggested_actions": [
                {"label": "குப்பை புகார் அளிக்கவும்", "action_type": "complaint_fill", "payload": {"category": "Sanitation", "description": "கடந்த சில நாட்களாக குப்பை சேகரிக்கப்படவில்லை, இதனால் துர்நாற்றம் வீசுகிறது."}}
            ]
        },
        "light": {
            "reply": "இருட்டான தெருக்கள் பாதுகாப்பற்றவை. தெருவிளக்கைச் சரிசெய்ய மின்சாரத் துறைக்கு அனுப்ப புகார் வடிவம் ஒன்றை தயாரித்துள்ளேன். அதை பூர்த்தி செய்வோம்.",
            "detected_intent": "complaint_draft",
            "suggested_actions": [
                {"label": "தெருவிளக்கு புகார்", "action_type": "complaint_fill", "payload": {"category": "Electricity", "description": "தெருவிளக்கு பழுதடைந்துள்ளது, இதனால் தெரு இருட்டாகவும் பாதுகாப்பற்றதாகவும் உள்ளது."}}
            ]
        },
        "leak": {
            "reply": "குடிநீர் கசிவு அல்லது கழிவுநீர் கசிவு உடனடியாக சரிசெய்யப்பட வேண்டும். நான் குடிநீர் வாரியத்திற்கு ஒரு புகாரைத் தயாரித்துள்ளேன். கீழே உள்ள பொத்தானைக் கிளிக் செய்யவும்.",
            "detected_intent": "complaint_draft",
            "suggested_actions": [
                {"label": "நீர் கசிவு புகார்", "action_type": "complaint_fill", "payload": {"category": "Water", "description": "குழாயில் நீர் கசிவு ஏற்பட்டு தெருவில் தண்ணீர் தேங்கியுள்ளது."}}
            ]
        },
        "scheme": {
            "reply": "விவசாயிகளுக்கான பிரதம மந்திரி கிசான், முதியோர் ஓய்வூதியத் திட்டம் மற்றும் ஆயுஷ்மான் பாரத் போன்ற பல்வேறு அரசு நலத்திட்டங்கள் உள்ளன. உங்களின் தகுதியைக் கண்டறியலாம்.",
            "detected_intent": "scheme_recommendation",
            "suggested_actions": [
                {"label": "தகுதி அறிய (வினாடி வினா)", "action_type": "scheme_quiz", "payload": {}},
                {"label": "அனைத்து திட்டங்கள்", "action_type": "link", "payload": {"route": "/schemes"}}
            ]
        },
        "default": {
            "reply": "வணக்கம்! நான் சேவைசாதி, உங்களின் AI குடிமை உதவியாளர். நான் அரசு சேவைகள், ஆவணங்கள், திட்டங்கள் பற்றி உங்களுக்கு வழிகாட்ட முடியும் அல்லது புகார்கள் அளிக்க உதவ முடியும். இன்று உங்களுக்கு நான் எவ்வாறு உதவட்டும்?",
            "detected_intent": "general_question",
            "suggested_actions": [
                {"label": "ஆதார் புதுப்பிப்பது எப்படி?", "action_type": "chat_preset", "payload": {"text": "ஆதார் அட்டை முகவரியை மாற்றுவது எப்படி?"}},
                {"label": "மின்விளக்கு புகார்", "action_type": "chat_preset", "payload": {"text": "பழுதடைந்த தெருவிளக்கு பற்றி புகார் செய்"}},
                {"label": "அரசு திட்டங்கள் தகுதி", "action_type": "scheme_quiz", "payload": {}}
            ]
        }
    }
}

def generate_mock_chat(message: str, lang: str = "en") -> dict:
    lang_key = lang if lang in MOCK_RESPONSES else "en"
    text = message.lower()

    if "aadhaar" in text or "आधार" in text or "ஆதார்" in text:
        return MOCK_RESPONSES[lang_key]["aadhaar"]
    elif "ration" in text or "राशन" in text or "ரேஷன்" in text:
        return MOCK_RESPONSES[lang_key]["ration"]
    elif "pothole" in text or "road" in text or "गड्ढा" in text or "सड़क" in text or "பள்ளம்" in text or "சாலை" in text:
        return MOCK_RESPONSES[lang_key]["pothole"]
    elif "garbage" in text or "trash" in text or "कचरा" in text or "कूड़ा" in text or "குப்பை" in text:
        return MOCK_RESPONSES[lang_key]["garbage"]
    elif "light" in text or "streetlight" in text or "बिजली" in text or "மின்சார" in text or "விளக்கு" in text:
        return MOCK_RESPONSES[lang_key]["light"]
    elif "leak" in text or "water" in text or "पानी" in text or "सीवर" in text or "நீர்" in text or "கசிவு" in text:
        return MOCK_RESPONSES[lang_key]["leak"]
    elif "scheme" in text or "eligible" in text or "yojana" in text or "पेंशन" in text or "योजना" in text or "திட்டம்" in text or "ஓய்வூதியம்" in text:
        return MOCK_RESPONSES[lang_key]["scheme"]
    else:
        return MOCK_RESPONSES[lang_key]["default"]

def get_chat_response(message: str, history: list, language: str = "en", context_page: str = None, user_profile: dict = None) -> dict:
    if not GEMINI_API_KEY:
        return generate_mock_chat(message, language)
    
    try:
        model = genai.GenerativeModel('gemini-1.5-flash')
        
        # Build prompt history and system instructions
        prompt_parts = [
            f"SYSTEM: {BASE_SYSTEM_PROMPT}",
            f"User Context Page: {context_page or 'None'}",
            f"User Profile: {json.dumps(user_profile or {})}",
            f"Requested Response Language: {language}"
        ]
        
        for msg in history[-5:]:  # Keep recent history
            role = "user" if msg.get("role") == "user" else "model"
            prompt_parts.append(f"{role.upper()}: {msg.get('content')}")
            
        prompt_parts.append(f"USER: {message}")
        prompt_parts.append("MODEL RESPONSE (VALID JSON):")
        
        response = model.generate_content(
            prompt_parts,
            generation_config=genai.types.GenerationConfig(
                temperature=0.3,
                response_mime_type="application/json"
            )
        )
        
        # Clean response and load JSON
        clean_text = response.text.strip()
        # Find JSON start if there is wrapping markdown
        if "```json" in clean_text:
            clean_text = re.search(r'```json(.*?)```', clean_text, re.DOTALL).group(1).strip()
        elif "```" in clean_text:
            clean_text = re.search(r'```(.*?)```', clean_text, re.DOTALL).group(1).strip()
            
        res_data = json.loads(clean_text)
        return res_data
    except Exception as e:
        print(f"Gemini generation error: {e}. Falling back to mock responses.")
        return generate_mock_chat(message, language)

def generate_complaint_draft(description_raw: str) -> dict:
    """
    Given a messy user complaint, uses AI (or mock) to structure and clean it up.
    Returns: { "category": str, "description_ai_generated": str, "severity": str }
    """
    desc_lower = description_raw.lower()
    
    # Simple rule-based detector for categories
    if any(k in desc_lower for k in ["road", "pothole", "street", "slipper"]):
        category = "Roads"
        severity = "High"
        mock_ai_desc = f"CRITICAL ROAD HAZARD: A significant road defect / pothole has been reported on site. This issue creates safety hazards for motor vehicles and pedestrians. Immediate inspection and repair (road patch) requested."
    elif any(k in desc_lower for k in ["garbage", "trash", "clean", "waste", "dump"]):
        category = "Sanitation"
        severity = "Medium"
        mock_ai_desc = f"SANITATION CONCERN: Accumulation of garbage and uncollected solid waste reported. This creates an unhygienic environment, potential pest issues, and foul odors. Prompt municipal waste collection vehicle dispatch is requested."
    elif any(k in desc_lower for k in ["light", "electricity", "dark", "wire"]):
        category = "Electricity"
        severity = "Medium"
        mock_ai_desc = f"PUBLIC UTILITY MALFUNCTION: Outage of public streetlighting fixture reported. Darkened pathways present increased safety risks. Replacement of defunct luminaire/bulbs is requested."
    elif any(k in desc_lower for k in ["water", "leak", "sewer", "drain"]):
        category = "Water"
        severity = "High"
        mock_ai_desc = f"INFRASTRUCTURE LEAKAGE: Running water or drainage/sewer overflow reported. This causes water logging, pavement degradation, and health risks. Urgent inspection and valve closure/pipe repair requested."
    else:
        category = "Other"
        severity = "Low"
        mock_ai_desc = f"CIVIC REQUEST: Civic complaint regarding municipal services. Details: '{description_raw}'. Requesting assessment and appropriate administrative action."

    if not GEMINI_API_KEY:
        return {
            "category": category,
            "description_ai_generated": mock_ai_desc,
            "severity": severity
        }
        
    try:
        model = genai.GenerativeModel('gemini-1.5-flash')
        prompt = f"""
        You are SevaSaathi AI. Analyze this raw user civic complaint:
        "{description_raw}"
        
        Generate:
        1. A clean, formal, respectful, and highly precise complaint text (in English) suitable for submitting to a municipal corporation department.
        2. Categorize it into one of: 'Roads', 'Water', 'Electricity', 'Sanitation', 'Public Safety', 'Other'.
        3. Rate severity as 'Low', 'Medium', or 'High'.
        
        Output only a JSON object matching this schema:
        {{
            "category": "string",
            "description_ai_generated": "string",
            "severity": "string"
        }}
        """
        response = model.generate_content(prompt, generation_config={"response_mime_type": "application/json", "temperature": 0.2})
        clean_text = response.text.strip()
        if "```json" in clean_text:
            clean_text = re.search(r'```json(.*?)```', clean_text, re.DOTALL).group(1).strip()
        return json.loads(clean_text)
    except Exception as e:
        print(f"Gemini complaint generation error: {e}. Using mock.")
        return {
            "category": category,
            "description_ai_generated": mock_ai_desc,
            "severity": severity
        }

def recommend_schemes(user_profile: dict) -> list:
    """
    Analyzes user profile and ranks all 10 mock schemes, returning match score + reasoning.
    """
    # Load schemes from seed logic
    from app.db.seed import schemes as raw_schemes
    
    # We will simulate matching by scanning criteria
    age = int(user_profile.get("age", 30))
    income = user_profile.get("income_bracket", "")
    occupation = user_profile.get("occupation", "").lower()
    
    is_low_income = income in ["Below ₹2.5 Lakhs", "₹2.5 Lakhs - ₹5 Lakhs"]
    is_farmer = "farm" in occupation or "agri" in occupation
    
    matched_results = []
    for s in raw_schemes:
        match_score = 40  # baseline
        reasoning = "This scheme provides general social support for which you may apply."
        
        sid = s["id"]
        if sid == "sch_pm_kisan":
            if is_farmer:
                match_score = 95
                reasoning = "You matched this scheme because your occupation is registered as Agriculture/Farmer."
            elif is_low_income:
                match_score = 60
                reasoning = "Farmers with low income are prioritized, but ownership of land is required."
        elif sid == "sch_ayushman":
            if is_low_income:
                match_score = 90
                reasoning = "Your income bracket qualifies you for low-income healthcare benefit coverage."
        elif sid == "sch_old_age":
            if age >= 60 and is_low_income:
                match_score = 95
                reasoning = "Matched because you are aged 60+ and belong to a lower income bracket."
            elif age >= 60:
                match_score = 70
                reasoning = "Matched due to senior citizen status, though BPL status is needed for full pension."
            else:
                match_score = 20
                reasoning = "This pension scheme requires candidates to be aged 60 or older."
        elif sid == "sch_atal_pension":
            if 18 <= age <= 40:
                match_score = 85
                reasoning = "You are in the perfect age eligibility window (18-40) to start pension contributions."
        elif sid == "sch_sukanya":
            match_score = 50
            reasoning = "Applicable if you have a daughter aged 10 or younger. Safe savings vehicle."
        elif sid == "sch_ration_free":
            if is_low_income:
                match_score = 90
                reasoning = "Qualifies for food security assistance under poverty alleviation guidelines."
        elif sid == "sch_scholarship":
            if age < 30 and is_low_income:
                match_score = 80
                reasoning = "Targeted towards students pursuing post-matric courses under income limits."
        
        matched_results.append({
            "id": s["id"],
            "name": s["name"],
            "benefit_summary": s["benefit_summary"],
            "category": s["category"],
            "eligibility_rules": s["eligibility_rules"],
            "apply_link_service_id": s["apply_link_service_id"],
            "match_percent": match_score,
            "reasoning": reasoning
        })
        
    # Sort by match percent descending
    matched_results.sort(key=lambda x: x["match_percent"], reverse=True)
    return matched_results
