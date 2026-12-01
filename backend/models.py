from pydantic import BaseModel, Field
from typing import Literal

class SensorReading(BaseModel):
    solar_generation_kwh: float = Field(ge=0)
    household_consumption_kwh: float = Field(ge=0)
    ev_demand_kwh: float = Field(ge=0)
    grid_load_percent: float = Field(ge=0, le=100)
    source: Literal["demo", "esp32", "manual"] = "demo"

class EnergyResult(BaseModel):
    solar_generation_kwh: float
    household_consumption_kwh: float
    household_solar_served_kwh: float
    grid_import_kwh: float
    surplus_kwh: float
    ev_demand_kwh: float
    matched_ev_kwh: float
    unmet_ev_demand_kwh: float
    remaining_surplus_kwh: float
    grid_load_percent: float
    grid_status: str
    charging_permission: str
    allocation_factor: float
    source: str
    is_demo: bool
