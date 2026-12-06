"""WebSocket Router for Real-Time Simulation Streaming.
"""
import json
import logging
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from backend.simulation_manager import SimulationManager

logger = logging.getLogger("websocket")
router = APIRouter()

@router.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    manager = SimulationManager.get_instance()
    await manager.connect_client(websocket)
    try:
        while True:
            data = await websocket.receive_text()
            try:
                msg = json.loads(data)
                msg_type = msg.get("type")

                if msg_type == "PAUSE":
                    manager.pause()
                elif msg_type == "RESUME":
                    manager.resume()
                elif msg_type == "RESET":
                    manager.reset()
                elif msg_type == "SET_SPEED":
                    mult = float(msg.get("multiplier", 1.0))
                    manager.set_speed(mult)
                elif msg_type == "REQUEST_FLY_DETAILS":
                    fly_id = msg.get("fly_id")
                    if fly_id:
                        details = manager.get_fly(fly_id)
                        await websocket.send_text(json.dumps({
                            "type": "FLY_DETAILS",
                            "fly_id": fly_id,
                            "details": details
                        }))
            except Exception as e:
                logger.error(f"Error handling WS message: {e}")
    except WebSocketDisconnect:
        manager.disconnect_client(websocket)
