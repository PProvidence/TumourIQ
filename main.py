from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os
import random
from PIL import Image
import io
import sqlite3
import uuid
from datetime import datetime
import json
from pathlib import Path
import uvicorn

app = FastAPI(title="TumourIQ - Brain Tumor Detection API")

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5050", "http://0.0.0.0:5050", "http://127.0.0.1:5050"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Create uploads directory
uploads_dir = Path("uploads")
uploads_dir.mkdir(exist_ok=True)

# Serve uploaded files
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

# SQLite database setup
DATABASE_PATH = "database.db"

def init_database():
    """Initialize SQLite database with required tables"""
    conn = sqlite3.connect(DATABASE_PATH)
    cursor = conn.cursor()
    
    # Create detections table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS detections (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            image_url TEXT NOT NULL,
            tumor_detected BOOLEAN NOT NULL,
            tumor_type TEXT,
            location TEXT,
            summary TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    
    conn.commit()
    conn.close()

# Initialize database on startup
init_database()

def mock_tumor_detection():
    """Mock AI model for brain tumor detection"""
    tumor_detected = random.random() > 0.6  # 40% chance of tumor detection
    
    if not tumor_detected:
        return {
            "tumor_detected": False,
            "tumor_type": None,
            "location": None,
            "summary": "No tumor detected. The MRI scan appears normal with no signs of abnormal growth or masses.",
        }

    tumor_types = ["Glioma", "Meningioma", "Pituitary"]
    locations = ["Frontal Lobe", "Temporal Lobe", "Cerebellum", "Parietal Lobe", "Occipital Lobe"]
    
    tumor_type = random.choice(tumor_types)
    location = random.choice(locations)
    
    summaries = {
        "Glioma": f"{tumor_type} detected in the {location}. This type of tumor originates from glial cells and requires immediate medical attention for proper staging and treatment planning.",
        "Meningioma": f"{tumor_type} identified in the {location} region. This tumor arises from the meninges and is typically slow-growing. Further evaluation recommended.",
        "Pituitary": f"{tumor_type} tumor detected near the pituitary gland region. This type affects hormone production and requires endocrinological evaluation alongside neurosurgical consultation.",
    }

    return {
        "tumor_detected": True,
        "tumor_type": tumor_type,
        "location": location,
        "summary": summaries[tumor_type],
    }

@app.post("/predict")
async def predict_tumor(
    file: UploadFile = File(...),
    user_id: str = Form(...)
):
    """
    Predict brain tumor from uploaded MRI scan
    """
    try:
        # Validate file type
        allowed_types = ["image/jpeg", "image/jpg", "image/png"]
        if file.content_type not in allowed_types:
            raise HTTPException(
                status_code=400, 
                detail="Only JPEG, JPG, and PNG images are allowed"
            )
        
        # Read and validate image
        contents = await file.read()
        try:
            image = Image.open(io.BytesIO(contents))
            image.verify()  # Verify it's a valid image
            image = Image.open(io.BytesIO(contents)).convert("RGB")  # Reopen for processing
        except Exception:
            raise HTTPException(status_code=400, detail="Invalid image file")
        
        # Save uploaded file
        file_id = str(uuid.uuid4())
        file_extension = os.path.splitext(file.filename)[1] or ".jpg"
        filename = f"{file_id}{file_extension}"
        file_path = uploads_dir / filename
        
        with open(file_path, "wb") as f:
            f.write(contents)
        
        # Generate mock AI prediction
        prediction = mock_tumor_detection()
        
        # Save detection to database
        detection_id = str(uuid.uuid4())
        conn = sqlite3.connect(DATABASE_PATH)
        cursor = conn.cursor()
        
        cursor.execute("""
            INSERT INTO detections 
            (id, user_id, image_url, tumor_detected, tumor_type, location, summary, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            detection_id,
            user_id,
            f"/uploads/{filename}",
            prediction["tumor_detected"],
            prediction["tumor_type"],
            prediction["location"],
            prediction["summary"],
            datetime.utcnow().isoformat()
        ))
        
        conn.commit()
        conn.close()
        
        return {
            **prediction,
            "detection_id": detection_id
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Detection failed: {str(e)}")

@app.get("/detections/{user_id}")
async def get_user_detections(user_id: str):
    """
    Get detection history for a user
    """
    try:
        conn = sqlite3.connect(DATABASE_PATH)
        cursor = conn.cursor()
        
        cursor.execute("""
            SELECT id, user_id, image_url, tumor_detected, tumor_type, location, summary, created_at
            FROM detections
            WHERE user_id = ?
            ORDER BY created_at DESC
        """, (user_id,))
        
        detections = []
        for row in cursor.fetchall():
            detections.append({
                "id": row[0],
                "userId": row[1],
                "imageUrl": row[2],
                "tumorDetected": bool(row[3]),
                "tumorType": row[4],
                "location": row[5],
                "summary": row[6],
                "createdAt": row[7]
            })
        
        conn.close()
        return detections
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch detections: {str(e)}")

@app.get("/")
async def root():
    """Health check endpoint"""
    return {"message": "TumourIQ Backend is running", "status": "healthy"}

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy", "service": "TumourIQ Backend"}

if __name__ == "__main__":
    # Run the FastAPI server
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )
