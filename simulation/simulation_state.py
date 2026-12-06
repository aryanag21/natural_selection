"""Simulation State Snapshot and WebSocket Data Serialization.
"""
from dataclasses import dataclass, field
from typing import Dict, List, Any, Optional

@dataclass
class SimulationFrame:
    tick: int
    time: float
    is_paused: bool
    speed_multiplier: float
    population_size: int
    active_flies: List[Dict[str, Any]]
    terminal_explosions: List[Dict[str, Any]]
    new_births: List[Dict[str, Any]]
    metrics: Dict[str, Any]
    environment: Dict[str, Any]
    events: List[Dict[str, Any]] = field(default_factory=list)

    def to_dict(self) -> Dict[str, Any]:
        return {
            "tick": self.tick,
            "time": round(self.time, 2),
            "is_paused": self.is_paused,
            "speed_multiplier": self.speed_multiplier,
            "population_size": self.population_size,
            "active_flies": self.active_flies,
            "terminal_explosions": self.terminal_explosions,
            "new_births": self.new_births,
            "metrics": self.metrics,
            "environment": self.environment,
            "events": self.events
        }
