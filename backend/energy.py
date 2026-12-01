from models import SensorReading, EnergyResult

def grid_policy(load: float) -> dict:
    # Prototype thresholds; Member 4 should validate these.
    if load >= 85:
        return {"status":"CONGESTED","charging_permission":"RESTRICTED","allocation_factor":0.0}
    if load >= 65:
        return {"status":"HIGH LOAD","charging_permission":"LIMITED","allocation_factor":0.5}
    return {"status":"NORMAL","charging_permission":"PERMITTED","allocation_factor":1.0}

def calculate_energy(r: SensorReading) -> EnergyResult:
    home_solar = min(r.solar_generation_kwh, r.household_consumption_kwh)
    grid_import = max(r.household_consumption_kwh-r.solar_generation_kwh, 0)
    surplus = max(r.solar_generation_kwh-r.household_consumption_kwh, 0)
    policy = grid_policy(r.grid_load_percent)
    matched = min(surplus, r.ev_demand_kwh*policy["allocation_factor"])
    return EnergyResult(
        solar_generation_kwh=round(r.solar_generation_kwh,2),
        household_consumption_kwh=round(r.household_consumption_kwh,2),
        household_solar_served_kwh=round(home_solar,2),
        grid_import_kwh=round(grid_import,2), surplus_kwh=round(surplus,2),
        ev_demand_kwh=round(r.ev_demand_kwh,2), matched_ev_kwh=round(matched,2),
        unmet_ev_demand_kwh=round(max(r.ev_demand_kwh-matched,0),2),
        remaining_surplus_kwh=round(max(surplus-matched,0),2),
        grid_load_percent=round(r.grid_load_percent,1),
        grid_status=policy["status"], charging_permission=policy["charging_permission"],
        allocation_factor=policy["allocation_factor"], source=r.source, is_demo=r.source=="demo"
    )
