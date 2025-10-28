from fastapi import FastAPI
from pydantic import BaseModel
from dotenv import load_dotenv
import os

load_dotenv()

app = FastAPI(title="ZenGears ML Service")

class Features(BaseModel):
    rpm: float
    coolant: float
    misfires: int
    mileage_since_oil: int

@app.post("/predict")
def predict(f: Features):
    risk = "low"
    if f.misfires > 5 or f.coolant > 110:
        risk = "high"
    elif f.coolant > 100:
        risk = "medium"
    suggestion = "Check spark plugs" if risk != "low" else "Normal"
    return {"risk": risk, "suggestion": suggestion}
