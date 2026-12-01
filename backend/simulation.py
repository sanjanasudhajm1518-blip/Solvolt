
"""
SOLVOLT - IoT & Solar Energy Monitoring Simulation

Run:
    python simulation.py
    python simulation.py --weather sunny --usage normal --count 5
    python simulation.py --weather cloudy --usage high --count 5
    python simulation.py --weather night --usage high --count 5
"""

import argparse
import json
import random
import time
from datetime import datetime


APPLIANCES = {
    "fan": (50, 75),
    "lights": (20, 60),
    "tv": (70, 120),
    "refrigerator": (100, 180),
    "laptop": (40, 90),
}

WEATHER_FACTORS = {
    "sunny": 1.00,
    "cloudy": 0.35,
    "night": 0.00
}


def generate_solar_reading(weather):
    if weather == "night":
        voltage = 0.0
        current = 0.0
    else:
        voltage = random.uniform(32.0, 42.0)
        sunlight_factor = WEATHER_FACTORS[weather]
        current = random.uniform(5.0, 9.0) * sunlight_factor
        current *= random.uniform(0.90, 1.10)

    power_w = voltage * current

    return round(voltage, 2), round(current, 2), round(power_w, 2)


def generate_household_reading(usage):
    appliance_readings = {}

    for appliance, (minimum, maximum) in APPLIANCES.items():
        watts = random.uniform(minimum, maximum)

        if usage == "high":
            watts *= 1.35

        if random.random() < 0.12:
            watts = 0.0

        appliance_readings[appliance] = round(watts, 2)

    total_w = round(sum(appliance_readings.values()), 2)

    return appliance_readings, total_w


def generate_sensor_data(weather="sunny", usage="normal"):
    if weather not in WEATHER_FACTORS:
        raise ValueError("weather must be sunny, cloudy, or night")

    if usage not in ("normal", "high"):
        raise ValueError("usage must be normal or high")

    voltage, current, solar_power_w = generate_solar_reading(weather)

    appliances, household_power_w = generate_household_reading(usage)

    sensor_status = "Online" if random.random() < 0.98 else "Offline"

    reading = {
        "voltage_v": voltage,
        "current_a": current,
        "solar_power_w": solar_power_w,
        "solar_generation_kw": round(solar_power_w / 1000.0, 4),
        "household_consumption_w": household_power_w,
        "household_consumption_kw": round(household_power_w / 1000.0, 4),
        "appliance_consumption_w": appliances,
        "weather": weather,
        "usage_scenario": usage,
        "timestamp": datetime.now().astimezone().isoformat(timespec="seconds"),
        "sensor_status": sensor_status,
    }

    return reading


def save_reading(reading):
    with open("latest_data.json", "w", encoding="utf-8") as file:
        json.dump(reading, file, indent=4)

    with open("sensor_history.jsonl", "a", encoding="utf-8") as file:
        file.write(json.dumps(reading) + "\n")


def main():
    parser = argparse.ArgumentParser(
        description="SOLVOLT solar and household sensor simulator"
    )

    parser.add_argument(
        "--weather",
        choices=("sunny", "cloudy", "night"),
        default="sunny"
    )

    parser.add_argument(
        "--usage",
        choices=("normal", "high"),
        default="normal"
    )

    parser.add_argument("--count", type=int, default=0)
    parser.add_argument("--interval", type=float, default=2.0)

    args = parser.parse_args()

    if args.count < 0 or args.interval < 0:
        parser.error("--count and --interval must not be negative")

    print("SOLVOLT sensor simulation started. Press Ctrl+C to stop.")

    generated = 0

    try:
        while args.count == 0 or generated < args.count:
            reading = generate_sensor_data(args.weather, args.usage)

            save_reading(reading)

            print(json.dumps(reading, indent=4), flush=True)

            generated += 1

            if args.count == 0 or generated < args.count:
                time.sleep(args.interval)

    except KeyboardInterrupt:
        print("\nSimulation stopped.")


if __name__ == "__main__":
    main()
