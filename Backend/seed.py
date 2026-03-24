
import firebase_admin
from firebase_admin import credentials, firestore

# Initialize Firebase (Make sure your json key name matches!)
cred = credentials.Certificate("firebase-key.json")
if not firebase_admin._apps:
    firebase_admin.initialize_app(cred)

db = firestore.client()

# Dummy data around your exact location
sample_resources = [
    {"name": "KIMS Hospital", "lat": 20.3535, "lon": 85.8160, "type": "Hospital", "status": "Available"},
    {"name": "KIIT Campus Ambulance", "lat": 20.3510, "lon": 85.8190, "type": "Ambulance", "status": "Available"},
    {"name": "Police Outpost", "lat": 20.3550, "lon": 85.8180, "type": "Police", "status": "Busy"}
]

for res in sample_resources:
    db.collection("resources").add(res)

print("✅ Successfully added sample resources to Firebase!")