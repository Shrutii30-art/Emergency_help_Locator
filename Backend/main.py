
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import firebase_admin
from firebase_admin import credentials, firestore

app = FastAPI()

# Allow React to talk to Python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Firebase
firebase_initialized = False
try:
    if not firebase_admin._apps:
        cred = credentials.Certificate("firebase-key.json")
        firebase_admin.initialize_app(cred)
        firebase_initialized = True
except Exception as e:
    print(f"Firebase Error: {e}")

db = firestore.client() if firebase_initialized else None

@app.get("/health")
def health_check():
    """Check if Firebase is connected"""
    return {
        "status": "ok",
        "firebase_initialized": firebase_initialized,
        "has_db": db is not None
    }

# Sample test data
TEST_RESOURCES = [
    {"name": "City Hospital", "lat": 20.3550, "lon": 85.8200, "type": "Hospital"},
    {"name": "Police Station", "lat": 20.3500, "lon": 85.8150, "type": "Police"},
    {"name": "Fire Department", "lat": 20.3480, "lon": 85.8250, "type": "Fire"},
]

@app.get("/test-data")
def add_test_data():
    """Add sample emergency resources to Firebase for testing"""
    if not firebase_initialized or not db:
        return {"status": "error", "message": "Firebase not initialized. Check firebase-key.json"}
    
    try:
        for resource in TEST_RESOURCES:
            db.collection("resources").add(resource)
        return {"status": "success", "message": f"Added {len(TEST_RESOURCES)} test resources"}
    except Exception as e:
        return {"status": "error", "message": str(e)}

@app.get("/nearby-help")
def get_nearby():
    if not firebase_initialized or not db:
        return {"error": "Firebase not initialized", "resources": [], "message": "Check firebase-key.json"}
    
    try:
        docs = db.collection("resources").stream()
        resources = []
        for doc in docs:
            doc_dict = doc.to_dict()
            if doc_dict:
                resources.append({
                    "name": doc_dict.get("name", "Unknown"),
                    "lat": doc_dict.get("lat", 0),
                    "lon": doc_dict.get("lon", 0),
                    "type": doc_dict.get("type", "Other")
                })
        return resources
    except Exception as e:
        return {"error": str(e), "resources": []}


from pydantic import BaseModel
from datetime import datetime

class SOSPayload(BaseModel):
    lat: float | None = None
    lon: float | None = None
    message: str = "SOS: immediate help required"

@app.post("/sos")
def send_sos(payload: SOSPayload):
    if not firebase_initialized or not db:
        return {"status": "error", "message": "Firebase not initialized"}

    try:
        alert = {
            "lat": payload.lat if payload.lat is not None else 20.3528,
            "lon": payload.lon if payload.lon is not None else 85.8184,
            "message": payload.message,
            "timestamp": datetime.utcnow().isoformat() + "Z",
            "status": "sent"
        }
        doc_ref = db.collection("alerts").add(alert)
        return {"status": "success", "id": doc_ref[1].id, "alert": alert}

    except Exception as e:
        return {"status": "error", "message": str(e)}

@app.get("/alerts")
def list_alerts(limit: int = 20):
    if not firebase_initialized or not db:
        return {"status": "error", "message": "Firebase not initialized"}

    try:
        docs = db.collection("alerts").order_by("timestamp", direction=firestore.Query.DESCENDING).limit(limit).stream()
        alerts = []
        for doc in docs:
            alert_dict = doc.to_dict()
            alert_dict["id"] = doc.id
            alerts.append(alert_dict)
        return {"status": "success", "alerts": alerts}
    except Exception as e:
        return {"status": "error", "message": str(e)}


@app.post("/alerts/{alert_id}/confirm")
def confirm_alert(alert_id: str):
    """Confirm an alert and update status in Firebase"""
    if not firebase_initialized or not db:
        return {"status": "error", "message": "Firebase not initialized"}

    try:
        db.collection("alerts").document(alert_id).update({
            "status": "confirmed",
            "confirmed_at": datetime.utcnow().isoformat() + "Z",
            "confirmation_message": "Help is on the way and will reach soon."
        })
        return {"status": "success", "message": "Alert confirmed"}
    except Exception as e:
        return {"status": "error", "message": str(e)}


@app.get("/alerts/{alert_id}/status")
def get_alert_status(alert_id: str):
    """Get the confirmation status of a specific alert"""
    if not firebase_initialized or not db:
        return {"status": "error", "message": "Firebase not initialized"}

    try:
        doc = db.collection("alerts").document(alert_id).get()
        if doc.exists:
            alert_data = doc.to_dict()
            alert_status = alert_data.get("status", "sent")
            confirmation_msg = alert_data.get("confirmation_message", "")
            print(f"✓ Alert {alert_id} Status: {alert_status} | Message: {confirmation_msg}")
            return {
                "status": "success",
                "alert_status": alert_status,
                "confirmation_message": confirmation_msg,
                "confirmed_at": alert_data.get("confirmed_at", "")
            }
        else:
            return {"status": "error", "message": "Alert not found"}
    except Exception as e:
        return {"status": "error", "message": str(e)}


@app.get("/alerts/{alert_id}/confirm-demo")
def confirm_alert_demo(alert_id: str):
    """Demo endpoint: Simulate responder confirming alert"""
    if not firebase_initialized or not db:
        return {"status": "error", "message": "Firebase not initialized"}

    try:
        print(f"🚑 CONFIRMING ALERT: {alert_id}")
        db.collection("alerts").document(alert_id).update({
            "status": "confirmed",
            "confirmed_at": datetime.utcnow().isoformat() + "Z",
            "confirmation_message": "🚑 Help is on the way and will reach soon!"
        })
        print(f"✅ Alert {alert_id} confirmed in Firebase")
        return {"status": "success", "message": "Alert confirmed - responders arriving!"}
    except Exception as e:
        return {"status": "error", "message": str(e)}