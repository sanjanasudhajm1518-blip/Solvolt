from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from models import SensorReading
from integrations import get_latest_sensor_reading, update_sensor_reading, match_energy

app = FastAPI(title="SOLVOLT Energy API", version="1.0.0")
app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:5173","http://127.0.0.1:5173"],
    allow_credentials=True, allow_methods=["*"], allow_headers=["*"])

@app.get("/health")
def health(): return {"status":"ok","service":"solvolt-api"}

@app.get("/api/dashboard")
def dashboard(): return match_energy(get_latest_sensor_reading()).model_dump()

@app.post("/api/sensors/readings")
def ingest(reading: SensorReading):
    update_sensor_reading(reading)
    return {"accepted":True,"source":reading.source}

@app.post("/api/demo/override")
def override(reading: SensorReading):
    reading.source = "manual"
    update_sensor_reading(reading)
    return {"accepted":True,"source":"manual"}
