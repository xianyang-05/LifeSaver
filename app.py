from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import numpy as np
import os
import uvicorn
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="Real-time Flood Monitoring API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class SensorData(BaseModel):
    temperature_c: Optional[float] = 0.0
    rainfall_mm: float
    river_level_m: float
    flow_rate_m3s: Optional[float] = 0.0
    turbidity_ntu: Optional[float] = 0.0

class StatusResponse(BaseModel):
    status: str
    flood_risk: float
    water_depth: float
    alertLevel: str
    message: str

try:
    import tensorflow as tf
    model = tf.keras.models.load_model('./models/flood_lstm.h5')
except Exception:
    model = None

@app.post("/api/predict", response_model=StatusResponse)
async def predict_flood(data: List[SensorData]):
    """
    Accepts an array of length 24 containing past 24 hours of sensor data.
    """
    if len(data) != 24:
        raise HTTPException(status_code=400, detail="Must provide exactly 24 sequence points.")
        
    features = [[d.rainfall_mm, d.river_level_m] for d in data]
    X_input = np.array([features])
    
    latest = data[-1]
    
    # Model prediction
    if model and not isinstance(model, str):
        try:
            pred_prob = float(model.predict(X_input)[0][0])
        except:
            pred_prob = 0.85 if latest.river_level_m > 8 else 0.15
    else:
        # Mock prediction logic for demo
        pred_prob = 0.85 if latest.river_level_m > 8 else 0.15
        
    water_depth = latest.river_level_m * 100 # Assuming current river level m to cm depth
    
    # Trigger alert if: flood risk > 0.7 OR water depth > 50 cm
    if pred_prob > 0.7 or water_depth > 50:
        if pred_prob > 0.9 or water_depth > 150:
            status = "Danger"
        else:
            status = "Warning"
    else:
        status = "Safe"
        
    return {
        "status": "success",
        "flood_risk": round(pred_prob, 4),
        "water_depth": round(water_depth, 2),
        "alertLevel": status,
        "message": f"{status} level detected. Water depth is {water_depth:.2f}cm with {pred_prob*100:.1f}% flood risk."
    }

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
