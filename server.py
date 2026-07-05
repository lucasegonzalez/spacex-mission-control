#!/usr/bin/env python3
"""
SpaceX Mission Control — Optional WebSocket Server.
Serves telemetry data over WebSocket for real-time streaming.

Usage:  pip install fastapi uvicorn websockets
        python server.py
        → Open http://localhost:8000
"""

import json, asyncio, math
from pathlib import Path
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.staticfiles import StaticFiles
from fastapi.responses import HTMLResponse

app = FastAPI(title="SpaceX Mission Control — Telemetry Server")

# Load telemetry data
DATA_PATH = Path(__file__).parent / "data" / "telemetry.json"
with open(DATA_PATH) as f:
    telemetry = json.load(f)

TOTAL_DURATION = telemetry[-1]["time"]
FRAME_INTERVAL = 0.05  # 20 fps playback
SPEED = 1.0

@app.get("/")
async def root():
    """Serve the main dashboard."""
    index_path = Path(__file__).parent / "index.html"
    return HTMLResponse(index_path.read_text())

@app.websocket("/ws/telemetry")
async def telemetry_stream(websocket: WebSocket):
    """Stream telemetry data in real-time over WebSocket."""
    await websocket.accept()
    print(f"[WS] Client connected")

    try:
        idx = 0
        while True:
            if idx >= len(telemetry):
                await websocket.send_json({"type": "complete"})
                break

            frame = telemetry[idx]
            await websocket.send_json({
                "type": "telemetry",
                "frame": frame,
                "progress": frame["time"] / TOTAL_DURATION,
            })

            idx += 1
            await asyncio.sleep(FRAME_INTERVAL / SPEED)

            # Check for control messages
            try:
                msg = await asyncio.wait_for(
                    websocket.receive_json(), timeout=0.001
                )
                if msg.get("command") == "pause":
                    await asyncio.Event().wait()  # block until next command
                elif msg.get("command") == "reset":
                    idx = 0
                elif msg.get("command") == "speed":
                    SPEED = msg.get("value", 1.0)
            except asyncio.TimeoutError:
                pass

    except WebSocketDisconnect:
        print(f"[WS] Client disconnected")
    except Exception as e:
        print(f"[WS] Error: {e}")

if __name__ == "__main__":
    import uvicorn
    print(f"🚀 SpaceX Mission Control — Telemetry Server")
    print(f"   Open http://localhost:8000 in your browser")
    print(f"   Data: {len(telemetry)} frames, {TOTAL_DURATION}s simulated")
    uvicorn.run(app, host="0.0.0.0", port=8000)
