import json
import uuid
import sqlite3
from app.db.connection import get_db_connection

def seed_database():
    conn = get_db_connection()
    cursor = conn.cursor()

    # Clear existing data to allow re-seeding
    cursor.execute("DELETE FROM users")
    cursor.execute("DELETE FROM services")
    cursor.execute("DELETE FROM documents")
    cursor.execute("DELETE FROM schemes")
    cursor.execute("DELETE FROM complaints")
    cursor.execute("DELETE FROM chat_sessions")

    # Seed default user
    default_user = {
        "id": "user_123",
        "name": "Rajesh Kumar",
        "phone": "9876543210",
        "email": "rajesh.kumar@example.com",
        "state": "Uttar Pradesh",
        "district": "Lucknow",
        "preferred_language": "en",
        "income_bracket": "Below ₹2.5 Lakhs",
        "occupation": "Agriculture/Farmer",
        "age": 45
    }
    cursor.execute('''
    INSERT OR REPLACE INTO users (id, name, phone, email, state, district, preferred_language, income_bracket, occupation, age)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ''', (
        default_user["id"], default_user["name"], default_user["phone"], default_user["email"],
        default_user["state"], default_user["district"], default_user["preferred_language"],
        default_user["income_bracket"], default_user["occupation"], default_user["age"]
    ))

    # Seed documents (20 documents)
    documents = [
        {"id": "doc_aadhaar", "name": "Aadhaar Card", "description": "12-digit unique identity number issued by UIDAI.", "how_to_obtain": "Apply online at uidai.gov.in or visit a local Aadhaar Seva Kendra.", "accepted_formats": ["PDF", "JPEG"]},
        {"id": "doc_pan", "name": "PAN Card", "description": "Permanent Account Number card issued by Income Tax Department.", "how_to_obtain": "Apply online on NSDL or UTITSL portal.", "accepted_formats": ["PDF", "JPEG"]},
        {"id": "doc_voter_id", "name": "Voter ID Card (EPIC)", "description": "Identity card issued by Election Commission of India.", "how_to_obtain": "Apply online on NVSP portal or at local BLO.", "accepted_formats": ["PDF", "JPEG"]},
        {"id": "doc_ration_card", "name": "Ration Card", "description": "Official document for purchasing subsidized food grains.", "how_to_obtain": "Apply at local Food & Civil Supplies Department Office.", "accepted_formats": ["PDF", "JPEG"]},
        {"id": "doc_income_cert", "name": "Income Certificate", "description": "State-issued document proving household annual income.", "how_to_obtain": "Apply online on state e-District portal or at Tehsil office.", "accepted_formats": ["PDF"]},
        {"id": "doc_caste_cert", "name": "Caste Certificate", "description": "State-issued document proving category (SC/ST/OBC).", "how_to_obtain": "Apply online on state e-District portal or at Tehsil office.", "accepted_formats": ["PDF"]},
        {"id": "doc_birth_cert", "name": "Birth Certificate", "description": "Official record of birth issued by Municipal Corporation.", "how_to_obtain": "Register birth within 21 days at local municipality or hospital.", "accepted_formats": ["PDF", "JPEG"]},
        {"id": "doc_death_cert", "name": "Death Certificate", "description": "Official record of death issued by Municipal Corporation.", "how_to_obtain": "Register death within 21 days at local municipality.", "accepted_formats": ["PDF", "JPEG"]},
        {"id": "doc_marriage_cert", "name": "Marriage Certificate", "description": "Proof of marriage registration.", "how_to_obtain": "Apply at local Marriage Registrar Office under Special/Hindu Marriage Act.", "accepted_formats": ["PDF"]},
        {"id": "doc_address_proof", "name": "Utility Bill (Electricity/Water)", "description": "Recent electricity or water bill as proof of residence.", "how_to_obtain": "Retrieve from utility provider portal (must be under 3 months old).", "accepted_formats": ["PDF", "JPEG"]},
        {"id": "doc_rent_agreement", "name": "Registered Rent Agreement", "description": "Proof of tenancy registered with sub-registrar.", "how_to_obtain": "Draft on stamp paper and register at sub-registrar office.", "accepted_formats": ["PDF"]},
        {"id": "doc_bank_passbook", "name": "Bank Passbook / Statement", "description": "Front page of bank passbook or recent 3 months statement.", "how_to_obtain": "Obtain from your bank branch or download via Net Banking.", "accepted_formats": ["PDF", "JPEG"]},
        {"id": "doc_passport_photo", "name": "Passport Size Photograph", "description": "Recent color photograph with white background.", "how_to_obtain": "Get photographed at any local studio.", "accepted_formats": ["JPEG"]},
        {"id": "doc_land_record", "name": "Land Record (RoR / Khata / Bhulekh)", "description": "Official proof of land ownership.", "how_to_obtain": "Download from state Bhulekh portal or get signed copy from Patwari.", "accepted_formats": ["PDF"]},
        {"id": "doc_disability_cert", "name": "Disability Certificate (UDID)", "description": "Unique Disability ID card for differently-abled citizens.", "how_to_obtain": "Apply online at swavlambancard.gov.in or local govt hospital.", "accepted_formats": ["PDF", "JPEG"]},
        {"id": "doc_age_proof", "name": "Age Proof (10th Marksheet/School Leaving)", "description": "School certificate or certificate from government doctor.", "how_to_obtain": "Obtain from your school board or government medical board.", "accepted_formats": ["PDF", "JPEG"]},
        {"id": "doc_self_declaration", "name": "Self Declaration Affidavit", "description": "Notarized self-declaration on stamp paper.", "how_to_obtain": "Draft text, print on stamp paper, and get notarized by a notary public.", "accepted_formats": ["PDF"]},
        {"id": "doc_driving_lic", "name": "Driving License", "description": "Official document authorizing driving of vehicles.", "how_to_obtain": "Apply online at Sarathi Parivahan portal and pass driving test.", "accepted_formats": ["PDF", "JPEG"]},
        {"id": "doc_voter_slip", "name": "Voter Information Slip", "description": "Official slip showing polling station and serial number.", "how_to_obtain": "Download from Voter Helpline App or NVSP website.", "accepted_formats": ["PDF", "JPEG"]},
        {"id": "doc_tax_receipt", "name": "Property Tax Receipt", "description": "Recent receipt of property tax payment.", "how_to_obtain": "Download from local Municipal Corporation portal.", "accepted_formats": ["PDF", "JPEG"]}
    ]

    for doc in documents:
        cursor.execute('''
        INSERT OR REPLACE INTO documents (id, name, description, how_to_obtain, accepted_formats)
        VALUES (?, ?, ?, ?, ?)
        ''', (doc["id"], doc["name"], doc["description"], doc["how_to_obtain"], json.dumps(doc["accepted_formats"])))

    # Seed services (15 services)
    services = [
        {"id": "serv_aadhaar_addr", "name": "Aadhaar Card Address Update", "category": "Identity", "description_plain": "Update your residential address on your Aadhaar card online or offline.", "eligibility": "Anyone with valid address proof or a family consent declaration.", "apply_mode": "Online & Offline", "avg_days": 7, "required_documents": ["doc_aadhaar", "doc_address_proof", "doc_passport_photo"]},
        {"id": "serv_ration_new", "name": "Apply for New Ration Card", "category": "Welfare", "description_plain": "Get a state ration card to buy subsidized food grains and fuel.", "eligibility": "Families living in the state under specified income thresholds.", "apply_mode": "Offline (Tehsil/Block)", "avg_days": 30, "required_documents": ["doc_aadhaar", "doc_income_cert", "doc_address_proof", "doc_passport_photo", "doc_bank_passbook"]},
        {"id": "serv_birth_cert", "name": "Birth Registration & Certificate", "category": "Identity", "description_plain": "Obtain official proof of birth from the local municipality.", "eligibility": "Parents or legal guardians of a child born in the municipal limits.", "apply_mode": "Online & Offline", "avg_days": 15, "required_documents": ["doc_address_proof", "doc_self_declaration"]},
        {"id": "serv_prop_tax", "name": "Property Tax Assessment & Payment", "category": "Property", "description_plain": "Assess annual value and pay municipal property taxes online.", "eligibility": "Property owners within the municipal corporation boundaries.", "apply_mode": "Online Only", "avg_days": 1, "required_documents": ["doc_land_record", "doc_tax_receipt"]},
        {"id": "serv_pan_new", "name": "Apply for New PAN Card", "category": "Identity", "description_plain": "Get a Permanent Account Number for financial and tax transactions.", "eligibility": "Any individual, minor, company, or trust residing in India.", "apply_mode": "Online & Offline", "avg_days": 10, "required_documents": ["doc_aadhaar", "doc_passport_photo"]},
        {"id": "serv_voter_reg", "name": "Voter ID Registration (Form 6)", "category": "Identity", "description_plain": "Register as a voter for local, state, and national elections.", "eligibility": "Indian citizens aged 18 or above on the qualifying date.", "apply_mode": "Online (NVSP)", "avg_days": 21, "required_documents": ["doc_aadhaar", "doc_age_proof", "doc_passport_photo"]},
        {"id": "serv_caste_cert", "name": "Caste Certificate Application", "category": "Welfare", "description_plain": "Get official document stating your caste (SC/ST/OBC) for reservations.", "eligibility": "Belonging to a recognized SC/ST/OBC community in the state.", "apply_mode": "Online & Offline", "avg_days": 15, "required_documents": ["doc_aadhaar", "doc_address_proof", "doc_caste_cert", "doc_self_declaration"]},
        {"id": "serv_income_cert", "name": "Income Certificate Application", "category": "Welfare", "description_plain": "Obtain an official document certifying your annual family income.", "eligibility": "Residents of the state requiring proof of income for schemes.", "apply_mode": "Online & Offline", "avg_days": 10, "required_documents": ["doc_aadhaar", "doc_address_proof", "doc_income_cert", "doc_self_declaration"]},
        {"id": "serv_driving_lic", "name": "Permanent Driving License", "category": "Identity", "description_plain": "Obtain authority to drive commercial or non-commercial vehicles.", "eligibility": "Aged 18+ with a valid Learner's License (active for at least 30 days).", "apply_mode": "Offline (RTO Exam)", "avg_days": 14, "required_documents": ["doc_aadhaar", "doc_age_proof", "doc_address_proof", "doc_passport_photo"]},
        {"id": "serv_electricity", "name": "New Domestic Electricity Connection", "category": "Utilities", "description_plain": "Request a power meter and connection setup for a residential building.", "eligibility": "Property owners or lawful occupiers of any residential premise.", "apply_mode": "Online Only", "avg_days": 7, "required_documents": ["doc_aadhaar", "doc_land_record", "doc_rent_agreement", "doc_address_proof"]},
        {"id": "serv_water_conn", "name": "New Water & Sewerage Connection", "category": "Utilities", "description_plain": "Get connected to municipal water supply and sanitation network.", "eligibility": "Property owners within the municipal grid boundaries.", "apply_mode": "Offline", "avg_days": 20, "required_documents": ["doc_aadhaar", "doc_land_record", "doc_tax_receipt"]},
        {"id": "serv_marriage_cert", "name": "Marriage Registration", "category": "Identity", "description_plain": "Legally register a marriage and obtain a certificate.", "eligibility": "Groom 21+, Bride 18+, married in jurisdiction or living there.", "apply_mode": "Offline (Registrar)", "avg_days": 30, "required_documents": ["doc_aadhaar", "doc_marriage_cert", "doc_age_proof", "doc_passport_photo"]},
        {"id": "serv_passport", "name": "Fresh Passport Application", "category": "Identity", "description_plain": "Apply for an Indian passport to travel internationally.", "eligibility": "Indian citizens residing in India.", "apply_mode": "Online & RPO Visit", "avg_days": 15, "required_documents": ["doc_aadhaar", "doc_age_proof", "doc_address_proof", "doc_passport_photo"]},
        {"id": "serv_old_age_pension", "name": "Old Age Pension Scheme Application", "category": "Welfare", "description_plain": "Apply for monthly social security pension for senior citizens.", "eligibility": "Aged 60+ living below poverty line (BPL).", "apply_mode": "Offline", "avg_days": 45, "required_documents": ["doc_aadhaar", "doc_age_proof", "doc_income_cert", "doc_bank_passbook", "doc_passport_photo"]},
        {"id": "serv_disability_card", "name": "UDID Disability Card Application", "category": "Health", "description_plain": "Apply for national unique card for Persons with Disabilities.", "eligibility": "Person with >40% certified medical disability.", "apply_mode": "Online Only", "avg_days": 25, "required_documents": ["doc_aadhaar", "doc_disability_cert", "doc_age_proof", "doc_passport_photo"]}
    ]

    for serv in services:
        cursor.execute('''
        INSERT OR REPLACE INTO services (id, name, category, description_plain, eligibility, apply_mode, avg_days, required_documents)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ''', (
            serv["id"], serv["name"], serv["category"], serv["description_plain"],
            serv["eligibility"], serv["apply_mode"], serv["avg_days"], json.dumps(serv["required_documents"])
        ))

    # Seed schemes (10 schemes)
    schemes = [
        {"id": "sch_pm_kisan", "name": "PM Kisan Samman Nidhi", "benefit_summary": "₹6,000 yearly income support in 3 equal installments directly to bank account.", "eligibility_rules": "Small and marginal farmers owning cultivable land up to 2 hectares.", "category": "Agriculture", "apply_link_service_id": "serv_income_cert"},
        {"id": "sch_ayushman", "name": "Ayushman Bharat (PM-JAY)", "benefit_summary": "Cashless health cover of up to ₹5 Lakhs per family per year for secondary/tertiary hospital care.", "eligibility_rules": "Low-income families identified by Socio-Economic Caste Census (SECC).", "category": "Health", "apply_link_service_id": "serv_disability_card"},
        {"id": "sch_pmay", "name": "Pradhan Mantri Awas Yojana (PMAY-U/G)", "benefit_summary": "Subsidies on home loans and financial assistance up to ₹1.2 Lakhs to build houses.", "eligibility_rules": "Families without pakka house, income below ₹18 Lakhs/year (tiered).", "category": "Property", "apply_link_service_id": "serv_income_cert"},
        {"id": "sch_atal_pension", "name": "Atal Pension Yojana (APY)", "benefit_summary": "Guaranteed minimum monthly pension of ₹1,000 to ₹5,000 after age 60.", "eligibility_rules": "All Indian citizens aged 18 to 40 years holding a bank account.", "category": "Welfare", "apply_link_service_id": "serv_old_age_pension"},
        {"id": "sch_sukanya", "name": "Sukanya Samriddhi Yojana (SSY)", "benefit_summary": "High-interest savings account for girl children with tax exemptions.", "eligibility_rules": "Parents/guardians of girl child aged 10 years or younger.", "category": "Welfare", "apply_link_service_id": "serv_birth_cert"},
        {"id": "sch_old_age", "name": "National Old Age Pension Scheme", "benefit_summary": "Monthly pension of ₹500 to ₹1,000 for destitute senior citizens.", "eligibility_rules": "Aged 60 or above, belonging to BPL household.", "category": "Welfare", "apply_link_service_id": "serv_old_age_pension"},
        {"id": "sch_ration_free", "name": "PM Garib Kalyan Anna Yojana", "benefit_summary": "5kg free food grains (wheat/rice) per person per month via ration shops.", "eligibility_rules": "Priority Household (PHH) and Antyodaya Anna Yojana (AAY) ration cardholders.", "category": "Welfare", "apply_link_service_id": "serv_ration_new"},
        {"id": "sch_pmsvanidhi", "name": "PM SVANidhi", "benefit_summary": "Collateral-free working capital loan of up to ₹10,000, interest subsidy.", "eligibility_rules": "Urban street vendors who were vending before March 24, 2020.", "category": "Welfare", "apply_link_service_id": "serv_income_cert"},
        {"id": "sch_scholarship", "name": "Post-Matric Scholarship Scheme", "benefit_summary": "Reimbursement of tuition fees and maintenance allowance for higher education.", "eligibility_rules": "SC/ST/OBC students with annual family income below ₹2.5 Lakhs.", "category": "Education", "apply_link_service_id": "serv_caste_cert"},
        {"id": "sch_ladli", "name": "Ladli Behna Yojana", "benefit_summary": "Monthly cash assistance of ₹1,250 for women to improve nutrition and health.", "eligibility_rules": "Married/widowed/divorced women aged 21-60, family income < ₹2.5 Lakhs.", "category": "Welfare", "apply_link_service_id": "serv_income_cert"}
    ]

    for sch in schemes:
        cursor.execute('''
        INSERT OR REPLACE INTO schemes (id, name, benefit_summary, eligibility_rules, category, apply_link_service_id)
        VALUES (?, ?, ?, ?, ?, ?)
        ''', (
            sch["id"], sch["name"], sch["benefit_summary"], sch["eligibility_rules"],
            sch["category"], sch["apply_link_service_id"]
        ))

    # Seed complaints (5 complaints)
    complaints = [
        {
            "id": "comp_1001",
            "user_id": "user_123",
            "category": "Roads",
            "description_raw": "huge pothole in the middle of MG Road near the SBI bank branch, my scooter almost slipped",
            "description_ai_generated": "CRITICAL ROAD DANGER: Large, deep pothole posing active hazard to vehicular traffic located on MG Road, adjacent to the State Bank of India (SBI) branch. Immediate patching requested to prevent accidents.",
            "location": "MG Road, near SBI Bank, Lucknow",
            "image_url": "https://images.unsplash.com/photo-1515162305285-0293e4767cc2?q=80&w=300",
            "status": "In Progress",
            "status_history": [
                {"status": "Submitted", "timestamp": "2026-07-01T10:15:30Z", "note": "Complaint registered successfully and assigned ID comp_1001."},
                {"status": "Acknowledged", "timestamp": "2026-07-02T09:00:00Z", "note": "Sanctioned to Public Works Department (PWD) Lucknow zone."},
                {"status": "In Progress", "timestamp": "2026-07-04T14:30:00Z", "note": "Road repair team dispatched for inspection. Work scheduled for the upcoming weekend."}
            ]
        },
        {
            "id": "comp_1002",
            "user_id": "user_123",
            "category": "Electricity",
            "description_raw": "street light not working since 4 days outside sector 4 park gate, very dark and unsafe at night",
            "description_ai_generated": "PUBLIC SAFETY RISK: Streetlight failure outside the main gate of Sector 4 Park. Area is completely unlit, creating a safety hazard for residents and evening walkers. Requesting replacement of bulb/fixture.",
            "location": "Sector 4 Park Gate, Lucknow",
            "image_url": None,
            "status": "Resolved",
            "status_history": [
                {"status": "Submitted", "timestamp": "2026-06-25T21:40:00Z", "note": "Complaint registered."},
                {"status": "Acknowledged", "timestamp": "2026-06-26T10:00:00Z", "note": "Assigned to Municipal Power Grid department."},
                {"status": "In Progress", "timestamp": "2026-06-27T08:30:00Z", "note": "Technician dispatched to replace the LED light assembly."},
                {"status": "Resolved", "timestamp": "2026-06-28T16:00:00Z", "note": "Streetlight fixture replaced and verified operational. Complaint closed."}
            ]
        },
        {
            "id": "comp_1003",
            "user_id": "user_123",
            "category": "Sanitation",
            "description_raw": "garbage collector did not come for last 5 days in block B, piles of trash smelling bad",
            "description_ai_generated": "SANITATION CONCERN: Regular municipal solid waste collection has failed to occur for 5 consecutive days in Block B. Accumulation of garbage is causing strong odors and sanitary concerns. Prompt dispatch of collection vehicle requested.",
            "location": "Block B, Sector 4, Lucknow",
            "image_url": None,
            "status": "Submitted",
            "status_history": [
                {"status": "Submitted", "timestamp": "2026-07-06T08:12:00Z", "note": "Complaint filed. Pending assignment to sanitation supervisor."}
            ]
        }
    ]

    for comp in complaints:
        cursor.execute('''
        INSERT OR REPLACE INTO complaints (id, user_id, category, description_raw, description_ai_generated, location, image_url, status, status_history)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', (
            comp["id"], comp["user_id"], comp["category"], comp["description_raw"],
            comp["description_ai_generated"], comp["location"], comp["image_url"],
            comp["status"], json.dumps(comp["status_history"])
        ))

    conn.commit()
    conn.close()
    print("Database seeded with mock entries.")

if __name__ == "__main__":
    import sys
    import os
    sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    from app.db.connection import init_db
    init_db()
    seed_database()
