
"""
SOLVOLT - Sensor to Backend Bridge

Connects the Python sensor simulator to FastAPI.
"""

import argparse
import json
import time
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError

from simulation import generate_sensor_data, save_reading

API_URL = "http://127.0.0.1:8000/api/sensors/readings"


def send_to_backend(reading, sample_hours, ev_demand, grid_load):

    # Convert simulated power (kW) into energy (kWh).
    # Each sample represents a configurable simulated time interval.
    solar_energy = reading["solar_generation_kw"] * sample_hours
    household_energy = reading["household_consumption_kw"] * sample_hours

    payload = {
        "solar_generation_kwh": round(solar_energy, 4),
        "household_consumption_kwh": round(household_energy, 4),
        "ev_demand_kwh": ev_demand,
        "grid_load_percent": grid_load,
        "source": "demo"
    }

    data = json.dumps(payload).encode("utf-8")

    request = Request(
        API_URL,
        data=data,
        headers={"Content-Type": "application/json"},
        method="POST"
    )

    try:
        with urlopen(request, timeout=5) as response:
            result = response.read().decode("utf-8")

            print("\nData successfully sent to SOLVOLT!")
            print("Backend response:", result)

    except HTTPError as error:
        print("Backend rejected the data:", error.code)
        print(error.read().decode("utf-8"))

    except URLError as error:
        print("Could not connect to backend:", error.reason)


def main():

    parser = argparse.ArgumentParser(
        description="SOLVOLT sensor-to-backend bridge"
    )

    parser.add_argument("--weather",
                        choices=["sunny", "cloudy", "night"],
                        default="sunny")

    parser.add_argument("--usage",
                        choices=["normal", "high"],
                        default="normal")

    parser.add_argument("--count", type=int, default=5)
    parser.add_argument("--interval", type=float, default=2.0)

    parser.add_argument("--sample-hours", type=float, default=1.0)
    parser.add_argument("--ev-demand", type=float, default=0.25)
    parser.add_argument("--grid-load", type=float, default=58.0)

    args = parser.parse_args()

    if args.count < 1 or args.interval < 0:
        parser.error("--count must be at least 1 and --interval non-negative")

    if args.sample_hours <= 0:
        parser.error("--sample-hours must be positive")

    if args.ev_demand < 0:
        parser.error("--ev-demand cannot be negative")

    if not 0 <= args.grid_load <= 100:
        parser.error("--grid-load must be between 0 and 100")

    print("SOLVOLT sensor bridge started!")

    for number in range(args.count):

        reading = generate_sensor_data(
            weather=args.weather,
            usage=args.usage
        )

        save_reading(reading)

        print(f"\nReading {number + 1}/{args.count}")
        print(json.dumps(reading, indent=4))

        send_to_backend(
            reading,
            args.sample_hours,
            args.ev_demand,
            args.grid_load
        )

        if number < args.count - 1:
            time.sleep(args.interval)

    print("\nSOLVOLT bridge finished!")


if __name__ == "__main__":
    main()
