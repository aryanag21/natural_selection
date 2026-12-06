"""Wind and Atmospheric Turbulence Dynamics.
"""
import math
import numpy as np
from typing import Dict, Any

class WindSystem:
    """Computes dynamic ambient wind and micro-turbulence."""

    def __init__(self, config: Dict[str, Any]):
        wind_cfg = config.get("wind", {})
        self.base_vector = np.array(wind_cfg.get("base_vector", [0.0, 0.0, 0.0]), dtype=np.float64)
        self.gust_magnitude = wind_cfg.get("gust_magnitude", 1.2)
        self.gust_frequency = wind_cfg.get("gust_frequency", 0.08)
        self.turbulence = wind_cfg.get("turbulence", 0.3)

    def get_wind(self, position: np.ndarray, time: float) -> np.ndarray:
        """Returns 3D wind velocity vector at given position and time."""
        # Temporal sinusoidal gust
        phase = time * self.gust_frequency * 2.0 * math.pi
        gust_x = math.sin(phase) * self.gust_magnitude
        gust_z = math.cos(phase * 0.7) * self.gust_magnitude * 0.5

        # Spatial turbulence based on coordinates
        turb_x = math.sin(position[0] * 0.05 + time) * self.turbulence
        turb_y = math.cos(position[2] * 0.05 + time * 1.2) * self.turbulence * 0.3
        turb_z = math.sin(position[1] * 0.05 + time * 0.9) * self.turbulence

        return self.base_vector + np.array([gust_x + turb_x, turb_y, gust_z + turb_z], dtype=np.float64)
