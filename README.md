# SpaceX Mission Control 🚀

Interactive Falcon 9 mission dashboard with real-time 3D telemetry visualization.

**Open in browser — no build step, no npm install.** Just serve the files.

## Quick Start

```bash
# Option A: Any HTTP server
npx serve .
# or python3 -m http.server 3000

# Option B: WebSocket streaming server (optional)
pip install fastapi uvicorn websockets
python server.py
```

Then open `http://localhost:3000` (or `http://localhost:8000` for the streaming server).

## Controls

| Key | Action |
|-----|--------|
| `Space` | Play / Pause |
| `R` | Reset |
| `1`-`4` | Speed (1×, 2×, 5×, 10×) |

Click any event dot on the timeline to jump to that moment.

## Architecture

```
spacex-mission-control/
├── index.html           # Entry point — imports Three.js from CDN
├── styles.css           # SpaceX dark theme & responsive layout
├── js/
│   ├── app.js           # Orchestrator — wires scene + dashboard
│   ├── scene.js         # Three.js 3D: rocket, particles, stars, camera
│   ├── dashboard.js     # Telemetry gauges, timeline, playback controls
│   └── data.js          # Telemetry data (pre-generated)
├── data/
│   └── telemetry.json   # Raw telemetry data (541 frames, 540s simulation)
├── server.py            # Optional FastAPI WebSocket server
└── generate_telemetry.py # Physics simulation script
```

## Data

The telemetry dataset simulates a Falcon 9 launch profile with realistic physics:

- **Duration**: 540 seconds (launch → payload deploy)
- **Parameters**: altitude, velocity, Mach, acceleration, downrange, stage, thrust
- **Events**: Liftoff → Max-Q → MECO → Stage Separation → SES-1 → Fairing Deploy → SECO-1 → Payload Deploy

Regenerate with: `python generate_telemetry.py`

## Tech Stack

- **Three.js** (CDN importmap) — 3D rendering, no build tools
- **Vanilla JS** — ES modules, zero dependencies
- **FastAPI** (optional) — WebSocket streaming server

## Credits

Inspired by [Shahar603's Launch Dashboard](https://github.com/shahar603/Launch-Dashboard), Kafka streaming pipelines, and real SpaceX mission control aesthetics.
