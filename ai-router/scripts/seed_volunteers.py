import random
from supabase import create_client, Client
import os
from dotenv import load_dotenv

# Load environment variables from .env
load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")

if not SUPABASE_URL or not SUPABASE_KEY:
    print("❌ Error: SUPABASE_URL or SUPABASE_KEY not found in environment.")
    exit(1)

supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

SKILLS_POOL = ['Medical', 'Transport', 'Heavy Lifting', 'Translation', 'Food Distribution']

def seed_volunteers(count=50):
    print(f"🚀 Seeding {count} volunteers in Bengaluru...")
    
    volunteers = []
    for i in range(1, count + 1):
        # Bounding box coordinates for Bengaluru
        lat = round(random.uniform(12.90, 13.05), 6)
        lon = round(random.uniform(77.50, 77.70), 6)
        
        # Random selection of 1-3 skills
        skills = random.sample(SKILLS_POOL, k=random.randint(1, 3))
        
        # Fake Indian phone number
        phone = f"+9198765{random.randint(10000, 99999)}"
        
        # Reliability score
        reliability = round(random.uniform(0.5, 1.0), 2)
        
        # PostGIS POINT string (longitude first)
        location_point = f"POINT({lon} {lat})"
        
        volunteer = {
            "name": f"Volunteer_{i}",
            "phone": phone,
            "skills": skills,
            "reliability_score": reliability,
            "location": location_point
        }
        volunteers.append(volunteer)
        
    # Bulk insert for efficiency
    try:
        response = supabase.table("volunteers").insert(volunteers).execute()
        print(f"✅ Success: Seeded {len(response.data)} volunteers into the database.")
    except Exception as e:
        print(f"❌ Error during seeding: {str(e)}")

if __name__ == "__main__":
    seed_volunteers()
