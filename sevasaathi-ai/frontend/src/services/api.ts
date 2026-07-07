// API Service client for SevaSaathi AI
// Attempts to communicate with local FastAPI backend; falls back to full client-side emulation if backend is offline.

const BASE_URL = 'http://localhost:8000/api';

// --- Seed Data for Client-Side Emulation ---
const MOCK_DOCUMENTS = [
  {id: "doc_aadhaar", name: "Aadhaar Card", description: "12-digit unique identity number issued by UIDAI.", how_to_obtain: "Apply online at uidai.gov.in or visit a local Aadhaar Seva Kendra.", accepted_formats: ["PDF", "JPEG"]},
  {id: "doc_pan", name: "PAN Card", description: "Permanent Account Number card issued by Income Tax Department.", how_to_obtain: "Apply online on NSDL or UTITSL portal.", accepted_formats: ["PDF", "JPEG"]},
  {id: "doc_voter_id", name: "Voter ID Card (EPIC)", description: "Identity card issued by Election Commission of India.", how_to_obtain: "Apply online on NVSP portal or at local BLO.", accepted_formats: ["PDF", "JPEG"]},
  {id: "doc_ration_card", name: "Ration Card", description: "Official document for purchasing subsidized food grains.", how_to_obtain: "Apply at local Food & Civil Supplies Department Office.", accepted_formats: ["PDF", "JPEG"]},
  {id: "doc_income_cert", name: "Income Certificate", description: "State-issued document proving household annual income.", how_to_obtain: "Apply online on state e-District portal or at Tehsil office.", accepted_formats: ["PDF"]},
  {id: "doc_caste_cert", name: "Caste Certificate", description: "State-issued document proving category (SC/ST/OBC).", how_to_obtain: "Apply online on state e-District portal or at Tehsil office.", accepted_formats: ["PDF"]},
  {id: "doc_birth_cert", name: "Birth Certificate", description: "Official record of birth issued by Municipal Corporation.", how_to_obtain: "Register birth within 21 days at local municipality or hospital.", accepted_formats: ["PDF", "JPEG"]},
  {id: "doc_death_cert", name: "Death Certificate", description: "Official record of death issued by Municipal Corporation.", how_to_obtain: "Register death within 21 days at local municipality.", accepted_formats: ["PDF", "JPEG"]},
  {id: "doc_marriage_cert", name: "Marriage Certificate", description: "Proof of marriage registration.", how_to_obtain: "Apply at local Marriage Registrar Office under Special/Hindu Marriage Act.", accepted_formats: ["PDF"]},
  {id: "doc_address_proof", name: "Utility Bill (Electricity/Water)", description: "Recent electricity or water bill as proof of residence.", how_to_obtain: "Retrieve from utility provider portal (must be under 3 months old).", accepted_formats: ["PDF", "JPEG"]},
  {id: "doc_rent_agreement", name: "Registered Rent Agreement", description: "Proof of tenancy registered with sub-registrar.", how_to_obtain: "Draft on stamp paper and register at sub-registrar office.", accepted_formats: ["PDF"]},
  {id: "doc_bank_passbook", name: "Bank Passbook / Statement", description: "Front page of bank passbook or recent 3 months statement.", how_to_obtain: "Obtain from your bank branch or download via Net Banking.", accepted_formats: ["PDF", "JPEG"]},
  {id: "doc_passport_photo", name: "Passport Size Photograph", description: "Recent color photograph with white background.", how_to_obtain: "Get photographed at any local studio.", accepted_formats: ["JPEG"]},
  {id: "doc_land_record", name: "Land Record (RoR / Khata / Bhulekh)", description: "Official proof of land ownership.", how_to_obtain: "Download from state Bhulekh portal or get signed copy from Patwari.", accepted_formats: ["PDF"]},
  {id: "doc_disability_cert", name: "Disability Certificate (UDID)", description: "Unique Disability ID card for differently-abled citizens.", how_to_obtain: "Apply online at swavlambancard.gov.in or local govt hospital.", accepted_formats: ["PDF", "JPEG"]},
  {id: "doc_age_proof", name: "Age Proof (10th Marksheet/School Leaving)", description: "School certificate or certificate from government doctor.", how_to_obtain: "Obtain from your school board or government medical board.", accepted_formats: ["PDF", "JPEG"]},
  {id: "doc_self_declaration", name: "Self Declaration Affidavit", description: "Notarized self-declaration on stamp paper.", how_to_obtain: "Draft text, print on stamp paper, and get notarized by a notary public.", accepted_formats: ["PDF"]},
  {id: "doc_driving_lic", name: "Driving License", description: "Official document authorizing driving of vehicles.", how_to_obtain: "Apply online at Sarathi Parivahan portal and pass driving test.", accepted_formats: ["PDF", "JPEG"]},
  {id: "doc_voter_slip", name: "Voter Information Slip", description: "Official slip showing polling station and serial number.", how_to_obtain: "Download from Voter Helpline App or NVSP website.", accepted_formats: ["PDF", "JPEG"]},
  {id: "doc_tax_receipt", name: "Property Tax Receipt", description: "Recent receipt of property tax payment.", how_to_obtain: "Download from local Municipal Corporation portal.", accepted_formats: ["PDF", "JPEG"]}
];

const MOCK_SERVICES = [
  {id: "serv_aadhaar_addr", name: "Aadhaar Card Address Update", category: "Identity", description_plain: "Update your residential address on your Aadhaar card online or offline.", eligibility: "Anyone with valid address proof or a family consent declaration.", apply_mode: "Online & Offline", avg_days: 7, required_documents: ["doc_aadhaar", "doc_address_proof", "doc_passport_photo"]},
  {id: "serv_ration_new", name: "Apply for New Ration Card", category: "Welfare", description_plain: "Get a state ration card to buy subsidized food grains and fuel.", eligibility: "Families living in the state under specified income thresholds.", apply_mode: "Offline (Tehsil/Block)", avg_days: 30, required_documents: ["doc_aadhaar", "doc_income_cert", "doc_address_proof", "doc_passport_photo", "doc_bank_passbook"]},
  {id: "serv_birth_cert", name: "Birth Registration & Certificate", category: "Identity", description_plain: "Obtain official proof of birth from the local municipality.", eligibility: "Parents or legal guardians of a child born in the municipal limits.", apply_mode: "Online & Offline", avg_days: 15, required_documents: ["doc_address_proof", "doc_self_declaration"]},
  {id: "serv_prop_tax", name: "Property Tax Assessment & Payment", category: "Property", description_plain: "Assess annual value and pay municipal property taxes online.", eligibility: "Property owners within the municipal corporation boundaries.", apply_mode: "Online Only", avg_days: 1, required_documents: ["doc_land_record", "doc_tax_receipt"]},
  {id: "serv_pan_new", name: "Apply for New PAN Card", category: "Identity", description_plain: "Get a Permanent Account Number for financial and tax transactions.", eligibility: "Any individual, minor, company, or trust residing in India.", apply_mode: "Online & Offline", avg_days: 10, required_documents: ["doc_aadhaar", "doc_passport_photo"]},
  {id: "serv_voter_reg", name: "Voter ID Registration (Form 6)", category: "Identity", description_plain: "Register as a voter for local, state, and national elections.", eligibility: "Indian citizens aged 18 or above on the qualifying date.", apply_mode: "Online (NVSP)", avg_days: 21, required_documents: ["doc_aadhaar", "doc_age_proof", "doc_passport_photo"]},
  {id: "serv_caste_cert", name: "Caste Certificate Application", category: "Welfare", description_plain: "Get official document stating your caste (SC/ST/OBC) for reservations.", eligibility: "Belonging to a recognized SC/ST/OBC community in the state.", apply_mode: "Online & Offline", avg_days: 15, required_documents: ["doc_aadhaar", "doc_address_proof", "doc_caste_cert", "doc_self_declaration"]},
  {id: "serv_income_cert", name: "Income Certificate Application", category: "Welfare", description_plain: "Obtain an official document certifying your annual family income.", eligibility: "Residents of the state requiring proof of income for schemes.", apply_mode: "Online & Offline", avg_days: 10, required_documents: ["doc_aadhaar", "doc_address_proof", "doc_income_cert", "doc_self_declaration"]},
  {id: "serv_driving_lic", name: "Permanent Driving License", category: "Identity", description_plain: "Obtain authority to drive commercial or non-commercial vehicles.", eligibility: "Aged 18+ with a valid Learner's License (active for at least 30 days).", apply_mode: "Offline (RTO Exam)", avg_days: 14, required_documents: ["doc_aadhaar", "doc_age_proof", "doc_address_proof", "doc_passport_photo"]},
  {id: "serv_electricity", name: "New Domestic Electricity Connection", category: "Utilities", description_plain: "Request a power meter and connection setup for a residential building.", eligibility: "Property owners or lawful occupiers of any residential premise.", apply_mode: "Online Only", avg_days: 7, required_documents: ["doc_aadhaar", "doc_land_record", "doc_rent_agreement", "doc_address_proof"]},
  {id: "serv_water_conn", name: "New Water & Sewerage Connection", category: "Utilities", description_plain: "Get connected to municipal water supply and sanitation network.", eligibility: "Property owners within the municipal grid boundaries.", apply_mode: "Offline", avg_days: 20, required_documents: ["doc_aadhaar", "doc_land_record", "doc_tax_receipt"]},
  {id: "serv_marriage_cert", name: "Marriage Registration", category: "Identity", description_plain: "Legally register a marriage and obtain a certificate.", eligibility: "Groom 21+, Bride 18+, married in jurisdiction or living there.", apply_mode: "Offline (Registrar)", avg_days: 30, required_documents: ["doc_aadhaar", "doc_marriage_cert", "doc_age_proof", "doc_passport_photo"]},
  {id: "serv_passport", name: "Fresh Passport Application", category: "Identity", description_plain: "Apply for an Indian passport to travel internationally.", eligibility: "Indian citizens residing in India.", apply_mode: "Online & RPO Visit", avg_days: 15, required_documents: ["doc_aadhaar", "doc_age_proof", "doc_address_proof", "doc_passport_photo"]},
  {id: "serv_old_age_pension", name: "Old Age Pension Scheme Application", category: "Welfare", description_plain: "Apply for monthly social security pension for senior citizens.", eligibility: "Aged 60+ living below poverty line (BPL).", apply_mode: "Offline", avg_days: 45, required_documents: ["doc_aadhaar", "doc_age_proof", "doc_income_cert", "doc_bank_passbook", "doc_passport_photo"]},
  {id: "serv_disability_card", name: "UDID Disability Card Application", category: "Health", description_plain: "Apply for national unique card for Persons with Disabilities.", eligibility: "Person with >40% certified medical disability.", apply_mode: "Online Only", avg_days: 25, required_documents: ["doc_aadhaar", "doc_disability_cert", "doc_age_proof", "doc_passport_photo"]}
];

const MOCK_SCHEMES = [
  {id: "sch_pm_kisan", name: "PM Kisan Samman Nidhi", benefit_summary: "₹6,000 yearly income support in 3 equal installments directly to bank account.", eligibility_rules: "Small and marginal farmers owning cultivable land up to 2 hectares.", category: "Agriculture", apply_link_service_id: "serv_income_cert"},
  {id: "sch_ayushman", name: "Ayushman Bharat (PM-JAY)", benefit_summary: "Cashless health cover of up to ₹5 Lakhs per family per year for secondary/tertiary hospital care.", eligibility_rules: "Low-income families identified by Socio-Economic Caste Census (SECC).", category: "Health", apply_link_service_id: "serv_disability_card"},
  {id: "sch_pmay", name: "Pradhan Mantri Awas Yojana (PMAY-U/G)", benefit_summary: "Subsidies on home loans and financial assistance up to ₹1.2 Lakhs to build houses.", eligibility_rules: "Families without pakka house, income below ₹18 Lakhs/year (tiered).", category: "Property", apply_link_service_id: "serv_income_cert"},
  {id: "sch_atal_pension", name: "Atal Pension Yojana (APY)", benefit_summary: "Guaranteed minimum monthly pension of ₹1,000 to ₹5,000 after age 60.", eligibility_rules: "All Indian citizens aged 18 to 40 years holding a bank account.", category: "Welfare", apply_link_service_id: "serv_old_age_pension"},
  {id: "sch_sukanya", name: "Sukanya Samriddhi Yojana (SSY)", benefit_summary: "High-interest savings account for girl children with tax exemptions.", eligibility_rules: "Parents/guardians of girl child aged 10 years or younger.", category: "Welfare", apply_link_service_id: "serv_birth_cert"},
  {id: "sch_old_age", name: "National Old Age Pension Scheme", benefit_summary: "Monthly pension of ₹500 to ₹1,000 for destitute senior citizens.", eligibility_rules: "Aged 60 or above, belonging to BPL household.", category: "Welfare", apply_link_service_id: "serv_old_age_pension"},
  {id: "sch_ration_free", name: "PM Garib Kalyan Anna Yojana", benefit_summary: "5kg free food grains (wheat/rice) per person per month via ration shops.", eligibility_rules: "Priority Household (PHH) and Antyodaya Anna Yojana (AAY) ration cardholders.", category: "Welfare", apply_link_service_id: "serv_ration_new"},
  {id: "sch_pmsvanidhi", name: "PM SVANidhi", benefit_summary: "Collateral-free working capital loan of up to ₹10,000, interest subsidy.", eligibility_rules: "Urban street vendors who were vending before March 24, 2020.", category: "Welfare", apply_link_service_id: "serv_income_cert"},
  {id: "sch_scholarship", name: "Post-Matric Scholarship Scheme", benefit_summary: "Reimbursement of tuition fees and maintenance allowance for higher education.", eligibility_rules: "SC/ST/OBC students with annual family income below ₹2.5 Lakhs.", category: "Education", apply_link_service_id: "serv_caste_cert"},
  {id: "sch_ladli", name: "Ladli Behna Yojana", benefit_summary: "Monthly cash assistance of ₹1,250 for women to improve nutrition and health.", eligibility_rules: "Married/widowed/divorced women aged 21-60, family income < ₹2.5 Lakhs.", category: "Welfare", apply_link_service_id: "serv_income_cert"}
];

// Seed initial complaints in localStorage if empty
const initLocalData = () => {
  if (!localStorage.getItem('ss_user')) {
    localStorage.setItem('ss_user', JSON.stringify({
      id: "user_123",
      name: "Rajesh Kumar",
      phone: "9876543210",
      email: "rajesh.kumar@example.com",
      state: "Uttar Pradesh",
      district: "Lucknow",
      preferred_language: "en",
      income_bracket: "Below ₹2.5 Lakhs",
      occupation: "Agriculture/Farmer",
      age: 45
    }));
  }
  
  if (!localStorage.getItem('ss_complaints')) {
    localStorage.setItem('ss_complaints', JSON.stringify([
      {
        id: "comp_1001",
        user_id: "user_123",
        category: "Roads",
        description_raw: "huge pothole in the middle of MG Road near the SBI bank branch, my scooter almost slipped",
        description_ai_generated: "CRITICAL ROAD DANGER: Large, deep pothole posing active hazard to vehicular traffic located on MG Road, adjacent to the State Bank of India (SBI) branch. Immediate patching requested to prevent accidents.",
        location: "MG Road, near SBI Bank, Lucknow",
        image_url: "https://images.unsplash.com/photo-1515162305285-0293e4767cc2?q=80&w=300",
        status: "In Progress",
        status_history: [
          {status: "Submitted", timestamp: "2026-07-01T10:15:30Z", note: "Complaint registered successfully and assigned ID comp_1001."},
          {status: "Acknowledged", timestamp: "2026-07-02T09:00:00Z", note: "Sanctioned to Public Works Department (PWD) Lucknow zone."},
          {status: "In Progress", timestamp: "2026-07-04T14:30:00Z", note: "Road repair team dispatched for inspection. Work scheduled for the upcoming weekend."}
        ],
        created_at: "2026-07-01T10:15:30Z"
      },
      {
        id: "comp_1002",
        user_id: "user_123",
        category: "Electricity",
        description_raw: "street light not working since 4 days outside sector 4 park gate, very dark and unsafe at night",
        description_ai_generated: "PUBLIC SAFETY RISK: Streetlight failure outside the main gate of Sector 4 Park. Area is completely unlit, creating a safety hazard for residents and evening walkers. Requesting replacement of bulb/fixture.",
        location: "Sector 4 Park Gate, Lucknow",
        image_url: null,
        status: "Resolved",
        status_history: [
          {status: "Submitted", timestamp: "2026-06-25T21:40:00Z", note: "Complaint registered."},
          {status: "Acknowledged", timestamp: "2026-06-26T10:00:00Z", note: "Assigned to Municipal Power Grid department."},
          {status: "In Progress", timestamp: "2026-06-27T08:30:00Z", note: "Technician dispatched to replace the LED light assembly."},
          {status: "Resolved", timestamp: "2026-06-28T16:00:00Z", note: "Streetlight fixture replaced and verified operational. Complaint closed."}
        ],
        created_at: "2026-06-25T21:40:00Z"
      },
      {
        id: "comp_1003",
        user_id: "user_123",
        category: "Sanitation",
        description_raw: "garbage collector did not come for last 5 days in block B, piles of trash smelling bad",
        description_ai_generated: "SANITATION CONCERN: Regular municipal solid waste collection has failed to occur for 5 consecutive days in Block B. Accumulation of garbage is causing strong odors and sanitary concerns. Prompt dispatch of collection vehicle requested.",
        location: "Block B, Sector 4, Lucknow",
        image_url: null,
        status: "Submitted",
        status_history: [
          {status: "Submitted", timestamp: "2026-07-06T08:12:00Z", note: "Complaint filed. Pending assignment to sanitation supervisor."}
        ],
        created_at: "2026-07-06T08:12:00Z"
      }
    ]));
  }
};

initLocalData();

// --- Network request helper with automatic local fallback ---
async function apiRequest(path: string, options: RequestInit = {}) {
  try {
    const response = await fetch(`${BASE_URL}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });
    if (!response.ok) throw new Error('API server returned error code');
    return await response.json();
  } catch (err) {
    console.warn(`FastAPI backend unreachable at ${path}. Falling back to client-side mock.`, err);
    return handleMockRequest(path, options);
  }
}

// --- Client-side Mock Request Router ---
function handleMockRequest(path: string, options: RequestInit) {
  const method = options.method || 'GET';
  
  // 1. Get user profile
  if (path === '/users/me' && method === 'GET') {
    const user = JSON.parse(localStorage.getItem('ss_user') || '{}');
    return { success: true, data: user };
  }
  
  // 2. Update user profile
  if (path === '/users/me' && method === 'PATCH') {
    const user = JSON.parse(localStorage.getItem('ss_user') || '{}');
    const body = JSON.parse(options.body as string);
    const updated = { ...user, ...body };
    localStorage.setItem('ss_user', JSON.stringify(updated));
    return { success: true, data: updated };
  }
  
  // 3. List services
  if (path.startsWith('/services') && method === 'GET') {
    const url = new URL(`${BASE_URL}${path}`);
    const q = url.searchParams.get('q')?.toLowerCase();
    const category = url.searchParams.get('category');
    
    // Check if ID requested: e.g. /services/serv_aadhaar_addr
    const idMatch = path.match(/^\/services\/([a-zA-Z0-9_-]+)/);
    if (idMatch) {
      const sId = idMatch[1];
      const service = MOCK_SERVICES.find(s => s.id === sId);
      if (!service) return { success: false, error: 'Service not found' };
      
      // Attach document details
      const docDetails = service.required_documents.map(dId => MOCK_DOCUMENTS.find(doc => doc.id === dId)).filter(Boolean);
      return { success: true, data: { ...service, documents_details: docDetails } };
    }
    
    let filtered = [...MOCK_SERVICES];
    if (category) {
      filtered = filtered.filter(s => s.category === category);
    }
    if (q) {
      filtered = filtered.filter(s => s.name.toLowerCase().includes(q) || s.description_plain.toLowerCase().includes(q));
    }
    return { success: true, data: filtered };
  }
  
  // 4. Get checklist documents
  if (path.startsWith('/documents/') && method === 'GET') {
    const serviceId = path.split('/documents/')[1];
    const service = MOCK_SERVICES.find(s => s.id === serviceId);
    if (!service) return { success: false, error: 'Service not found' };
    const docs = service.required_documents.map(dId => MOCK_DOCUMENTS.find(doc => doc.id === dId)).filter(Boolean);
    return { success: true, data: docs };
  }
  
  // 5. List schemes
  if (path === '/schemes' && method === 'GET') {
    return { success: true, data: MOCK_SCHEMES };
  }
  
  // 6. Schemes recommendation quiz
  if (path === '/schemes/recommend' && method === 'POST') {
    const user = JSON.parse(localStorage.getItem('ss_user') || '{}');
    const age = parseInt(user.age || '30');
    const income = user.income_bracket || '';
    const occupation = (user.occupation || '').toLowerCase();
    
    const isLowIncome = income === 'Below ₹2.5 Lakhs' || income === '₹2.5 Lakhs - ₹5 Lakhs';
    const isFarmer = occupation.includes('farm') || occupation.includes('agri');
    
    const ranked = MOCK_SCHEMES.map(s => {
      let score = 40;
      let reason = 'This scheme provides general social support for which you may apply.';
      
      if (s.id === 'sch_pm_kisan') {
        if (isFarmer) { score = 95; reason = 'You matched this scheme because your occupation is registered as Agriculture/Farmer.'; }
        else if (isLowIncome) { score = 60; reason = 'Farmers with low income are prioritized, but ownership of land is required.'; }
      } else if (s.id === 'sch_ayushman') {
        if (isLowIncome) { score = 90; reason = 'Your income bracket qualifies you for low-income healthcare benefit coverage.'; }
      } else if (s.id === 'sch_old_age') {
        if (age >= 60 && isLowIncome) { score = 95; reason = 'Matched because you are aged 60+ and belong to a lower income bracket.'; }
        else if (age >= 60) { score = 70; reason = 'Matched due to senior citizen status, though BPL status is needed for full pension.'; }
        else { score = 20; reason = 'This pension scheme requires candidates to be aged 60 or older.'; }
      } else if (s.id === 'sch_atal_pension') {
        if (age >= 18 && age <= 40) { score = 85; reason = 'You are in the perfect age eligibility window (18-40) to start pension contributions.'; }
      } else if (s.id === 'sch_sukanya') {
        score = 50; reason = 'Applicable if you have a daughter aged 10 or younger. Safe savings vehicle.';
      } else if (s.id === 'sch_ration_free') {
        if (isLowIncome) { score = 90; reason = 'Qualifies for food security assistance under poverty alleviation guidelines.'; }
      } else if (s.id === 'sch_scholarship') {
        if (age < 30 && isLowIncome) { score = 80; reason = 'Targeted towards students pursuing post-matric courses under income limits.'; }
      }
      
      return {
        ...s,
        match_percent: score,
        reasoning: reason
      };
    });
    
    ranked.sort((a, b) => b.match_percent - a.match_percent);
    return { success: true, data: ranked };
  }
  
  // 7. List complaints
  if (path === '/complaints' && method === 'GET') {
    const list = JSON.parse(localStorage.getItem('ss_complaints') || '[]');
    return { success: true, data: list };
  }
  
  // 8. Complaint details
  if (path.startsWith('/complaints/') && method === 'GET') {
    const cId = path.split('/complaints/')[1];
    const list = JSON.parse(localStorage.getItem('ss_complaints') || '[]');
    const complaint = list.find((c: any) => c.id === cId);
    if (!complaint) return { success: false, error: 'Complaint not found' };
    return { success: true, data: complaint };
  }
  
  // 9. Create complaint
  if (path === '/complaints' && method === 'POST') {
    const list = JSON.parse(localStorage.getItem('ss_complaints') || '[]');
    const body = JSON.parse(options.body as string);
    
    // Simulate AI extraction
    const raw = body.description_raw.toLowerCase();
    let category = body.category || 'Other';
    let aiDesc = `CIVIC COMPLAINT: Details: "${body.description_raw}". Requested municipal review.`;
    
    if (raw.includes('road') || raw.includes('pothole') || raw.includes('pavement')) {
      category = 'Roads';
      aiDesc = 'CRITICAL ROAD HAZARD: Large pothole or pavement failure causing vehicular driving risk. Immediate repair patch requested.';
    } else if (raw.includes('garbage') || raw.includes('trash') || raw.includes('waste')) {
      category = 'Sanitation';
      aiDesc = 'SANITATION ISSUE: Accumulated street waste or delayed collection service causing public hygiene risk. Prompt collection requested.';
    } else if (raw.includes('light') || raw.includes('bulb') || raw.includes('dark')) {
      category = 'Electricity';
      aiDesc = 'OUTAGE REPORT: Malfunctioning streetlight fixture causing pedestrian insecurity. Luminaire replacement requested.';
    } else if (raw.includes('water') || raw.includes('leak') || raw.includes('drain')) {
      category = 'Water';
      aiDesc = 'INFRASTRUCTURE BREAKAGE: High volume water leakage or sewer overflow causing local flooding. Immediate municipal intervention requested.';
    }
    
    const newComp = {
      id: `comp_${Math.random().toString(36).substr(2, 6)}`,
      user_id: 'user_123',
      category,
      description_raw: body.description_raw,
      description_ai_generated: aiDesc,
      location: body.location || 'Unknown Address',
      image_url: body.image_url || null,
      status: 'Submitted',
      status_history: [
        { status: 'Submitted', timestamp: new Date().toISOString(), note: 'Complaint registered via SevaSaathi AI Client-Side backup.' }
      ],
      created_at: new Date().toISOString()
    };
    
    list.unshift(newComp);
    localStorage.setItem('ss_complaints', JSON.stringify(list));
    return { success: true, data: newComp };
  }
  
  // 10. AI Chat Response
  if (path === '/chat' && method === 'POST') {
    const body = JSON.parse(options.body as string);
    const message = body.message.toLowerCase();
    const lang = body.language || 'en';
    
    // Exact same rules as the Python fallback
    const MOCK_CHAT_REPLIES: Record<string, Record<string, any>> = {
      en: {
        aadhaar: {
          reply: "You can update your Aadhaar card address online via the official UIDAI portal or offline at an Aadhaar Seva Kendra. You will need a utility bill or rent agreement. Would you like to view the required documents list?",
          detected_intent: "service_inquiry",
          suggested_actions: [{label: "View Aadhaar Checklist", action_type: "document_checklist", payload: {service_id: "serv_aadhaar_addr"}}]
        },
        ration: {
          reply: "To apply for a new Ration Card, visit the Food & Civil Supplies Department (Tehsil office). Bring family identity cards, photo, and an income certificate. Shall I show you the full documents checklist?",
          detected_intent: "service_inquiry",
          suggested_actions: [{label: "View Ration Card Checklist", action_type: "document_checklist", payload: {service_id: "serv_ration_new"}}]
        },
        issue: {
          reply: "I can write and draft a formal municipal complaint for you. Would you like to launch the AI Complaint Generator to file an issue like potholes or garbage?",
          detected_intent: "complaint_draft",
          suggested_actions: [{label: "File AI Complaint", action_type: "complaint_fill", payload: {description: body.message}}]
        },
        scheme: {
          reply: "Several social security and welfare schemes are active, such as Atal Pension Yojana, PM Kisan, and Ayushman Bharat health insurance. Try our scheme finder to see matches.",
          detected_intent: "scheme_recommendation",
          suggested_actions: [{label: "Start Schemes Finder", action_type: "scheme_quiz", payload: {}}]
        },
        default: {
          reply: "Hello! I am SevaSaathi, your AI civic assistant. I can guide you through government services, documents, schemes, or help you file municipal complaints. What can I do for you?",
          detected_intent: "general_question",
          suggested_actions: [
            {label: "How to update Aadhaar?", action_type: "chat_preset", payload: {text: "How do I update my Aadhaar address?"}},
            {label: "Report a broken streetlight", action_type: "chat_preset", payload: {text: "I want to report a broken streetlight"}},
            {label: "Find eligible schemes", action_type: "scheme_quiz", payload: {}}
          ]
        }
      },
      hi: {
        aadhaar: {
          reply: "आप अपना आधार पता UIDAI वेबसाइट पर ऑनलाइन या नजदीकी आधार केंद्र से अपडेट कर सकते हैं। इसके लिए बिजली बिल या किराया समझौते की आवश्यकता होगी। क्या आप आवश्यक दस्तावेज़ देखना चाहते हैं?",
          detected_intent: "service_inquiry",
          suggested_actions: [{label: "आधार दस्तावेज़ देखें", action_type: "document_checklist", payload: {service_id: "serv_aadhaar_addr"}}]
        },
        ration: {
          reply: "नया राशन कार्ड बनवाने के लिए तहसील के खाद्य विभाग कार्यालय में संपर्क करें। आपको पहचान पत्र और आय प्रमाण पत्र की आवश्यकता होगी। क्या मैं दस्तावेज़ सूची दिखाऊं?",
          detected_intent: "service_inquiry",
          suggested_actions: [{label: "राशन कार्ड दस्तावेज़", action_type: "document_checklist", payload: {service_id: "serv_ration_new"}}]
        },
        issue: {
          reply: "मैं नगर निगम के लिए आपकी शिकायत का ड्राफ्ट तैयार कर सकता हूँ। क्या आप शिकायत दर्ज करने के लिए शिकायत जनरेटर खोलना चाहते हैं?",
          detected_intent: "complaint_draft",
          suggested_actions: [{label: "शिकायत जनरेटर खोलें", action_type: "complaint_fill", payload: {description: body.message}}]
        },
        scheme: {
          reply: "किसानों के लिए पीएम किसान, स्वास्थ्य के लिए आयुष्मान भारत और अटल पेंशन जैसी योजनाएं उपलब्ध हैं। अपनी योग्यता जांचने के लिए हमारा क्विज शुरू करें।",
          detected_intent: "scheme_recommendation",
          suggested_actions: [{label: "योग्यता की जांच करें", action_type: "scheme_quiz", payload: {}}]
        },
        default: {
          reply: "नमस्कार! मैं सेवासाथी हूँ, आपका AI नागरिक सहायक। मैं सेवाओं, दस्तावेज़ों, योजनाओं की जानकारी दे सकता हूँ या शिकायतें दर्ज कराने में मदद कर सकता हूँ। बताएं मैं क्या मदद करूँ?",
          detected_intent: "general_question",
          suggested_actions: [
            {label: "आधार अपडेट कैसे करें?", action_type: "chat_preset", payload: {text: "आधार कार्ड का पता कैसे बदलें?"}},
            {label: "स्ट्रीटलाइट शिकायत दर्ज करें", action_type: "chat_preset", payload: {text: "खराब स्ट्रीटलाइट की शिकायत दर्ज करें"}},
            {label: "योग्यता क्विज शुरू करें", action_type: "scheme_quiz", payload: {}}
          ]
        }
      },
      ta: {
        aadhaar: {
          reply: "உங்கள் ஆதார் அட்டை முகவரியை UIDAI இணையதளம் மூலமாகவோ அல்லது ஆதார் சேவை மையம் மூலமாகவோ புதுப்பிக்கலாம். இதற்கு மின்சாரக் கட்டணம் அல்லது வாடகை சான்று தேவை. தேவையான ஆவணங்களை பார்க்க வேண்டுமா?",
          detected_intent: "service_inquiry",
          suggested_actions: [{label: "ஆதார் ஆவணங்கள் காண்க", action_type: "document_checklist", payload: {service_id: "serv_aadhaar_addr"}}]
        },
        ration: {
          reply: "புதிய ரேஷன் கார்டுக்கு வட்டாட்சியர் அலுவலக உணவுத் துறையை அணுகவும். குடும்ப விவரங்கள், வருமானச் சான்றிதழ் தேவைப்படும். தேவையான ஆவணங்களை உங்களுக்குக் காட்டட்டுமா?",
          detected_intent: "service_inquiry",
          suggested_actions: [{label: "ரேஷன் கார்டு ஆவணங்கள்", action_type: "document_checklist", payload: {service_id: "serv_ration_new"}}]
        },
        issue: {
          reply: "உங்களுக்காக மாநகராட்சிக்கு அனுப்பும் முறையான புகாரை என்னால் எழுத முடியும். தெருவிளக்கு அல்லது சாலை பழுது பற்றி புகார் செய்ய விரும்புகிறீர்களா?",
          detected_intent: "complaint_draft",
          suggested_actions: [{label: "புகார் அளிக்கவும்", action_type: "complaint_fill", payload: {description: body.message}}]
        },
        scheme: {
          reply: "அரசின் பல திட்டங்கள் உள்ளன, எ.கா. பிரதம மந்திரி கிசான், ஆயுஷ்மான் பாரத் மற்றும் முதியோர் ஓய்வூதியங்கள். தகுதியைக் கண்டறிய வினாடி வினாவைத் தொடங்கவும்.",
          detected_intent: "scheme_recommendation",
          suggested_actions: [{label: "திட்டங்கள் தகுதி காண்க", action_type: "scheme_quiz", payload: {}}]
        },
        default: {
          reply: "வணக்கம்! நான் சேவைசாதி, உங்களின் AI குடிமை உதவியாளர். நான் அரசு சேவைகள், ஆவணங்கள், திட்டங்கள் பற்றி உங்களுக்கு வழிகாட்ட முடியும் அல்லது புகார்கள் அளிக்க உதவ முடியும். என்ன உதவி வேண்டும்?",
          detected_intent: "general_question",
          suggested_actions: [
            {label: "ஆதார் முகவரி மாற்றுவது?", action_type: "chat_preset", payload: {text: "ஆதார் அட்டை முகவரியை மாற்றுவது எப்படி?"}},
            {label: "பழுதடைந்த தெருவிளக்கு", action_type: "chat_preset", payload: {text: "பழுதடைந்த தெருவிளக்கு பற்றி புகார் செய்"}},
            {label: "திட்டங்கள் தகுதி அறிய", action_type: "scheme_quiz", payload: {}}
          ]
        }
      }
    };
    
    const langKey = MOCK_CHAT_REPLIES[lang] ? lang : 'en';
    let replyObj = MOCK_CHAT_REPLIES[langKey].default;
    
    if (message.includes('aadhaar') || message.includes('आधार') || message.includes('ஆதார்')) {
      replyObj = MOCK_CHAT_REPLIES[langKey].aadhaar;
    } else if (message.includes('ration') || message.includes('राशन') || message.includes('ரேஷன்')) {
      replyObj = MOCK_CHAT_REPLIES[langKey].ration;
    } else if (message.includes('pothole') || message.includes('garbage') || message.includes('light') || message.includes('leak') || message.includes('street') || message.includes('road') || message.includes('गड्ढा') || message.includes('कचरा') || message.includes('बिजली') || message.includes('पानी') || message.includes('சாலை') || message.includes('குப்பை') || message.includes('விளக்கு')) {
      replyObj = MOCK_CHAT_REPLIES[langKey].issue;
      // customize description in payload
      replyObj = {
        ...replyObj,
        suggested_actions: [{
          ...replyObj.suggested_actions[0],
          payload: { description: body.message }
        }]
      };
    } else if (message.includes('scheme') || message.includes('yojana') || message.includes('pension') || message.includes('योजना') || message.includes('पेंशन') || message.includes('திட்டம்')) {
      replyObj = MOCK_CHAT_REPLIES[langKey].scheme;
    }
    
    return {
      success: true,
      data: {
        ...replyObj,
        language: langKey
      }
    };
  }
  
  return { success: false, error: `Mock endpoint for ${path} not found` };
}

// --- Exported API Services ---
export const api = {
  getUser: () => apiRequest('/users/me'),
  updateUser: (profile: any) => apiRequest('/users/me', { method: 'PATCH', body: JSON.stringify(profile) }),
  
  getServices: (q?: string, category?: string) => {
    let path = '/services';
    const params = new URLSearchParams();
    if (q) params.append('q', q);
    if (category) params.append('category', category);
    const queryStr = params.toString();
    if (queryStr) path += `?${queryStr}`;
    return apiRequest(path);
  },
  
  getServiceDetail: (id: string) => apiRequest(`/services/${id}`),
  getDocumentsChecklist: (serviceId: string) => apiRequest(`/documents/${serviceId}`),
  
  getSchemes: () => apiRequest('/schemes'),
  recommendSchemes: (quiz?: any) => {
    if (quiz) {
      return apiRequest('/schemes/recommend', { method: 'POST', body: JSON.stringify(quiz) });
    }
    return apiRequest('/schemes/recommend', { method: 'POST' });
  },
  
  getComplaints: () => apiRequest('/complaints'),
  getComplaintDetail: (id: string) => apiRequest(`/complaints/${id}`),
  createComplaint: (complaint: { description_raw: string; location: string; category?: string; image_url?: string | null }) => {
    return apiRequest('/complaints', { method: 'POST', body: JSON.stringify(complaint) });
  },
  
  sendChatMessage: (message: string, history: any[], language: string, contextPage?: string) => {
    return apiRequest('/chat', {
      method: 'POST',
      body: JSON.stringify({ message, history, language, context_page: contextPage })
    });
  }
};
