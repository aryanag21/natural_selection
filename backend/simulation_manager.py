"""Simulation Manager: Hosts the Async Background Loop and WebSocket Broadcasts.
"""
import asyncio
import json
import logging
from typing import Dict, Any, List, Optional, Set
from fastapi import WebSocket
from simulation.engine import SimulationEngine
from simulation.brain.connectome_adapter import ConnectomeAdapter
from backend.database import Database

logger = logging.getLogger("simulation_manager")

class SimulationManager:
    _instance: Optional["SimulationManager"] = None

    def __init__(self):
        self.engine = SimulationEngine()
        self.db = Database()
        self.connectome_adapter = ConnectomeAdapter(mode="SIMPLIFIED")
        self.current_experiment_id = "exp_default"

        # WebSockets
        self.active_connections: Set[WebSocket] = set()

        # Background loop task
        self.is_running = True
        self.target_fps = 25
        self.loop_task: Optional[asyncio.Task] = None

    @classmethod
    def get_instance(cls) -> "SimulationManager":
        if cls._instance is None:
            cls._instance = cls()
        return cls._instance

    async def connect_client(self, websocket: WebSocket) -> None:
        await websocket.accept()
        self.active_connections.add(websocket)
        # Send initial state immediately
        initial_frame = self.engine.get_current_frame().to_dict()
        await websocket.send_text(json.dumps({
            "type": "INITIAL_STATE",
            "frame": initial_frame
        }))

    def disconnect_client(self, websocket: WebSocket) -> None:
        self.active_connections.discard(websocket)

    async def broadcast(self, message: Dict[str, Any]) -> None:
        if not self.active_connections:
            return
        payload = json.dumps(message)
        disconnected = set()
        for ws in self.active_connections:
            try:
                await ws.send_text(payload)
            except Exception:
                disconnected.add(ws)

        for ws in disconnected:
            self.active_connections.discard(ws)

    async def start_loop(self) -> None:
        """Starts the background continuous simulation tick loop."""
        if self.loop_task is None or self.loop_task.done():
            self.is_running = True
            self.loop_task = asyncio.create_task(self._simulation_loop())

    async def stop_loop(self) -> None:
        self.is_running = False
        if self.loop_task:
            self.loop_task.cancel()
            try:
                await self.loop_task
            except asyncio.CancelledError:
                pass
            self.loop_task = None

    async def _simulation_loop(self) -> None:
        dt_target = 1.0 / self.target_fps
        while self.is_running:
            start_time = asyncio.get_event_loop().time()
            try:
                frame = self.engine.step()

                # Save terminal events to DB
                if frame.terminal_explosions:
                    for ev in frame.terminal_explosions:
                        self.db.save_genealogy_record(self.current_experiment_id, ev)

                # Periodic snapshot (every 100 ticks)
                if frame.tick % 100 == 0:
                    self.db.record_snapshot(
                        exp_id=self.current_experiment_id,
                        tick=frame.tick,
                        sim_time=frame.time,
                        population_count=frame.population_size,
                        metrics=frame.metrics
                    )

                # Broadcast frame
                await self.broadcast({
                    "type": "FRAME_UPDATE",
                    "frame": frame.to_dict()
                })
            except Exception as e:
                logger.error(f"Error in simulation loop: {e}", exc_info=True)

            elapsed = asyncio.get_event_loop().time() - start_time
            sleep_time = max(0.005, dt_target - elapsed)
            await asyncio.sleep(sleep_time)

    # Simulation Controls
    def pause(self) -> None:
        self.engine.pause()

    def resume(self) -> None:
        self.engine.resume()

    def set_speed(self, multiplier: float) -> None:
        self.engine.set_speed(multiplier)

    def reset(self) -> None:
        self.engine.reset()

    def get_fly(self, fly_id: str) -> Optional[Dict[str, Any]]:
        details = self.engine.get_fly_details(fly_id)
        if not details:
            return None

        # Add biological neuropil projection
        fly = self.engine.population.get(fly_id)
        if fly:
            telemetry = fly.controller.brain.get_telemetry(self.engine.clock.sim_time)
            biological_projection = self.connectome_adapter.project_to_biological_neuropil(telemetry)
            details["biological_neuropil_projection"] = biological_projection

        return details

    def trigger_event(self, event_type: str, duration: float, intensity: float) -> Dict[str, Any]:
        ev = self.engine.environment.add_event(event_type, duration=duration, intensity=intensity)
        return ev.to_dict()
