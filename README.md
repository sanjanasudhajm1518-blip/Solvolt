# SOLVOLT Premium prototype

React + Vite frontend, FastAPI backend, Python energy logic.

## Run it (Windows)
Terminal 1:
```powershell
cd backend
py -m venv .venv
.venv\Scripts\activate
py -m pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```
Terminal 2:
```powershell
cd frontend
npm install
npm run dev
```
Open the Vite URL (normally http://localhost:5173). API docs: http://localhost:8000/docs.

## Team integration contracts
- Member 2: POST `/api/sensors/readings` with `solar_generation_kwh`, `household_consumption_kwh`, `ev_demand_kwh`, `grid_load_percent`, `source:"esp32"`.
- Member 3: replace `match_energy()` in `backend/integrations.py`; preserve the `EnergyResult` response shape.
- Member 4: replace `grid_policy_adapter()` in `backend/integrations.py`; policy fields are `status`, `charging_permission`, `allocation_factor`.
- Member 1: frontend polls `GET /api/dashboard` every 5 seconds.

Household demand is served first. Surplus = max(solar − household, 0). EV matching is limited by both surplus and the grid allocation factor. First-launch values are demo data, not live measurements.
