import sqlite3
import os
from app.config import DATABASE_URL

def get_db_connection():
    conn = sqlite3.connect(DATABASE_URL)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db_connection()
    cursor = conn.cursor()

    # Create users table
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        name TEXT,
        phone TEXT,
        email TEXT,
        state TEXT,
        district TEXT,
        preferred_language TEXT,
        income_bracket TEXT,
        occupation TEXT,
        age INTEGER,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    ''')

    # Create services table
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS services (
        id TEXT PRIMARY KEY,
        name TEXT,
        category TEXT,
        description_plain TEXT,
        eligibility TEXT,
        apply_mode TEXT,
        avg_days INTEGER,
        required_documents TEXT -- JSON array of document IDs
    )
    ''')

    # Create documents table
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS documents (
        id TEXT PRIMARY KEY,
        name TEXT,
        description TEXT,
        how_to_obtain TEXT,
        accepted_formats TEXT -- JSON array of strings
    )
    ''')

    # Create complaints table
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS complaints (
        id TEXT PRIMARY KEY,
        user_id TEXT,
        category TEXT,
        description_raw TEXT,
        description_ai_generated TEXT,
        location TEXT,
        image_url TEXT,
        status TEXT,
        status_history TEXT, -- JSON array of {status, timestamp, note}
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    ''')

    # Create schemes table
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS schemes (
        id TEXT PRIMARY KEY,
        name TEXT,
        benefit_summary TEXT,
        eligibility_rules TEXT, -- JSON rules description or simple text
        category TEXT,
        apply_link_service_id TEXT
    )
    ''')

    # Create chat_sessions table
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS chat_sessions (
        id TEXT PRIMARY KEY,
        user_id TEXT,
        messages TEXT -- JSON list of messages
    )
    ''')

    conn.commit()
    conn.close()
    print("Database tables initialized successfully.")
