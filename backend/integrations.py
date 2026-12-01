# Teammate-owned modules plug in through these adapters.
from models import SensorReading
from energy import calculate_energy, grid_policy

_latest = SensorReading(solar_generation_kwh=8.2, household_consumption_kwh=3.1,
    ev_demand_kwh=4.0, grid_load_percent=58, source="demo")

# MEMBER 2: replace this in-memory reading with ESP32/MQTT ingestion.
def get_latest_sensor_reading(): return _latest
def update_sensor_reading(reading):
    global _latest
    _latest = reading
    return _latest

# MEMBER 3: replace with the team's energy matching algorithm.
def match_energy(reading): return calculate_energy(reading)

# MEMBER 4: replace with grid monitor/policy module.
def grid_policy_adapter(load_percent): return grid_policy(load_percent)
