"""Environment package initialization.
"""
import numpy as np
from typing import Dict, List, Any, Optional
from simulation.environment.obstacles import get_default_obstacles
from simulation.environment.food import get_default_food_sources
from simulation.environment.wind import WindSystem
from simulation.environment.environmental_events import EnvironmentalEvent

class Environment:
    """Represents the complete 3D ecosystem physical domain."""

    def __init__(self, config: Dict[str, Any]):
        self.config = config
        self.bounds = config.get("bounds", {
            "x_min": -50.0, "x_max": 50.0,
            "y_min": 0.0, "y_max": 60.0,
            "z_min": -50.0, "z_max": 50.0
        })
        self.obstacles: List[Dict[str, Any]] = config.get("obstacles", get_default_obstacles())
        self.food_sources: List[Dict[str, Any]] = config.get("food_sources", get_default_food_sources())
        self.wind_system = WindSystem(config)
        self.active_events: List[EnvironmentalEvent] = []

    def get_wind_at(self, position: np.ndarray, time: float) -> np.ndarray:
        """Calculates ambient wind plus active storm disturbances."""
        wind = self.wind_system.get_wind(position, time)
        for ev in self.active_events:
            if ev.is_active and ev.event_type == "WIND_STORM":
                storm_vector = np.array([3.5 * ev.intensity, 0.0, 1.5 * ev.intensity])
                wind += storm_vector
        return wind

    def step(self, dt: float) -> None:
        """Update active dynamic events."""
        self.active_events = [ev for ev in self.active_events if ev.update(dt)]

    def add_event(self, event_type: str, duration: float = 20.0, intensity: float = 1.0) -> EnvironmentalEvent:
        ev = EnvironmentalEvent(event_type=event_type, duration=duration, intensity=intensity)
        self.active_events.append(ev)
        return ev

    def to_dict(self) -> Dict[str, Any]:
        return {
            "bounds": self.bounds,
            "obstacles": self.obstacles,
            "food_sources": self.food_sources,
            "active_events": [ev.to_dict() for ev in self.active_events]
        }

__all__ = ["Environment", "WindSystem", "EnvironmentalEvent", "get_default_obstacles", "get_default_food_sources"]
