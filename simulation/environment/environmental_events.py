"""Dynamic Environmental Events and Disturbances.
"""
from typing import Dict, Any, Optional

class EnvironmentalEvent:
    """Represents a temporary or permanent environmental modification."""

    def __init__(
        self,
        event_type: str,
        duration: float = 20.0,
        intensity: float = 1.0,
        metadata: Optional[Dict[str, Any]] = None
    ):
        self.event_type = event_type  # "WIND_STORM", "FOOD_BLIGHT", "TURBULENCE_GUST"
        self.duration = duration
        self.remaining_time = duration
        self.intensity = intensity
        self.metadata = metadata or {}
        self.is_active = True

    def update(self, dt: float) -> bool:
        """Update event timer. Returns True if event is still active."""
        if not self.is_active:
            return False
        self.remaining_time -= dt
        if self.remaining_time <= 0:
            self.is_active = False
        return self.is_active

    def to_dict(self) -> Dict[str, Any]:
        return {
            "event_type": self.event_type,
            "duration": self.duration,
            "remaining_time": round(self.remaining_time, 2),
            "intensity": self.intensity,
            "is_active": self.is_active,
            "metadata": self.metadata
        }
