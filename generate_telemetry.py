#!/usr/bin/env python3
"""
SpaceX Mission Control — Telemetry Data Generator
Simulates a Falcon 9 launch profile using realistic physics:
  1D vertical ascent + gravity turn approximation.
  Outputs data/telemetry.json used by the frontend.
"""

import json, math, os

# ── Falcon 9 parameters ──────────────────────────────────
G0 = 9.80665  # m/s²

# Stage 1
S1_THRUST_SL = 7_607e3       # N (sea level)
S1_ISP_SL   = 282.0          # s
S1_DRY_MASS = 22_200         # kg
S1_FUEL_MASS = 398_000       # kg
S1_BURN_TIME = 162.0         # s

# Stage 2
S2_THRUST_VAC = 934e3        # N
S2_ISP_VAC    = 348.0        # s
S2_DRY_MASS   = 4_000        # kg
S2_FUEL_MASS  = 92_000       # kg
S2_BURN_TIME  = 397.0        # s

PAYLOAD_MASS  = 15_000       # kg
DIAMETER      = 3.7          # m
AREA          = math.pi * (DIAMETER / 2) ** 2
CD            = 0.35

# Atmosphere (exponential model)
RHO0 = 1.225                 # kg/m³ at sea level
SCALE_H = 8_500              # m

TOTAL_DURATION = 540         # seconds of simulation
DT = 1.0                     # 1-second steps

# ── Events ────────────────────────────────────────────────
EVENTS = [
    (0,     "Liftoff"),
    (58,    "Max-Q"),
    (162,   "MECO"),
    (165,   "Stage Separation"),
    (168,   "Second Stage Ignition"),
    (220,   "Fairing Deploy"),
    (350,   "SECO-1"),
    (360,   "Payload Deploy"),
]

# ── Simulation ────────────────────────────────────────────
def air_density(alt):
    return RHO0 * math.exp(-alt / SCALE_H)

def simulate():
    frames = []
    t = 0.0

    # State
    alt = 0.0          # m
    vel = 0.0          # m/s
    mass_s1 = S1_FUEL_MASS + S1_DRY_MASS
    mass_s2 = S2_FUEL_MASS + S2_DRY_MASS + PAYLOAD_MASS
    stage = 1
    fuel_s1 = S1_FUEL_MASS
    fuel_s2 = S2_FUEL_MASS
    downrange = 0.0
    pitch_angle = 90.0   # degrees from horizontal

    while t <= TOTAL_DURATION:
        rho = air_density(alt)
        drag = 0.5 * rho * vel * vel * CD * AREA

        # Determine thrust and mass flow
        if stage == 1 and t < S1_BURN_TIME and fuel_s1 > 0:
            thrust = S1_THRUST_SL
            mdot = thrust / (S1_ISP_SL * G0)
            fuel_s1 -= mdot * DT
            if fuel_s1 < 0:
                fuel_s1 = 0
            current_mass = S1_DRY_MASS + mass_s2 + fuel_s1
        elif stage == 2 and t > 165 and fuel_s2 > 0:
            thrust = S2_THRUST_VAC
            mdot = thrust / (S2_ISP_VAC * G0)
            fuel_s2 -= mdot * DT
            if fuel_s2 < 0:
                fuel_s2 = 0
            current_mass = S2_DRY_MASS + PAYLOAD_MASS + fuel_s2
        else:
            thrust = 0
            current_mass = mass_s2 if stage == 2 else S1_DRY_MASS + mass_s2

        # Gravity
        g = G0 * (6_371_000 / (6_371_000 + alt)) ** 2

        # Net vertical acceleration
        pitch_rad = math.radians(pitch_angle)
        thrust_vertical = thrust * math.sin(pitch_rad)
        thrust_horizontal = thrust * math.cos(pitch_rad)

        accel_vertical = (thrust_vertical - drag) / current_mass - g
        accel_horizontal = thrust_horizontal / current_mass

        # Gravity turn (pitch over)
        if t > 10 and stage == 1:
            pitch_angle = max(45, pitch_angle - 0.08 * DT)
        elif stage == 2:
            pitch_angle = max(15, pitch_angle - 0.03 * DT)

        # Integrate
        if alt > 0 or accel_vertical > 0:   # don't go below ground
            vel += accel_vertical * DT
            alt = max(0, alt + vel * DT)
            downrange += abs(thrust_horizontal / (current_mass + 1)) * DT * 0.5

        # Event this frame
        current_event = None
        for evt_time, evt_name in EVENTS:
            if abs(t - evt_time) < 0.5:
                current_event = evt_name

        # Stage separation
        if t >= 165 and stage == 1:
            stage = 2
            mass_s2 = current_mass - S1_DRY_MASS

        frames.append({
            "time": round(t, 1),
            "altitude_km": round(alt / 1000, 2),
            "velocity_ms": round(vel, 1),
            "velocity_mach": round(vel / 340, 2),
            "acceleration_g": round((accel_vertical + g) / G0, 2),
            "downrange_km": round(downrange / 1000, 2),
            "stage": stage,
            "thrust_kN": round(thrust / 1000, 1),
            "event": current_event,
            "pitch": round(pitch_angle, 1),
        })

        t += DT

    return frames

# ── Main ──────────────────────────────────────────────────
if __name__ == "__main__":
    data = simulate()
    os.makedirs("data", exist_ok=True)
    with open("data/telemetry.json", "w") as f:
        json.dump(data, f, indent=2)
    print(f"✅ Generated {len(data)} telemetry frames → data/telemetry.json")
    print(f"   Duration: {data[-1]['time']}s simulated")
    print(f"   Max altitude: {max(f['altitude_km'] for f in data)} km")
    print(f"   Max velocity: {max(f['velocity_ms'] for f in data):.0f} m/s ({max(f['velocity_mach'] for f in data):.1f} Mach)")
