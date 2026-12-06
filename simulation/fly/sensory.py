"""Sensory Perception System for Flies.
"""
import math
import numpy as np
from typing import Dict, List, Any

class SensorySystem:
    """Computes sensory inputs: obstacle proximity, olfactory scent gradients, boundaries."""

    def __init__(self, genes: Dict[str, float]):
        self.spatial_awareness = genes.get("spatial_awareness", 0.5)
        self.sensory_sensitivity = genes.get("sensory_sensitivity", 0.5)

        # Detection ranges
        self.visual_range = 10.0 + (self.spatial_awareness * 25.0)
        self.scent_range = 15.0 + (self.sensory_sensitivity * 35.0)

    def perceive(
        self,
        position: np.ndarray,
        forward_vec: np.ndarray,
        current_speed: float,
        energy: float,
        obstacles: List[Dict[str, Any]],
        food_sources: List[Dict[str, Any]],
        bounds: Dict[str, float]
    ) -> List[float]:
        """Returns 6 normalized sensory inputs for the neural controller:
        0: Obstacle Forward Proximity [0, 1]
        1: Obstacle Lateral Proximity [0, 1]
        2: Food Scent Concentration [0, 1]
        3: Normalized Speed Perception [0, 1]
        4: Internal Energy Status [0, 1]
        5: Boundary Proximity [0, 1]
        """
        px = float(position[0])
        py = float(position[1])
        pz = float(position[2])
        fx = float(forward_vec[0])
        fy = float(forward_vec[1])
        fz = float(forward_vec[2])

        # 1 & 2: Obstacles (Forward and Lateral)
        obs_fwd = 0.0
        obs_lat = 0.0
        vis_rng = self.visual_range
        for obs in obstacles:
            opos = obs.get("position", [0, 0, 0])
            dx = float(opos[0]) - px
            dy = float(opos[1]) - py
            dz = float(opos[2]) - pz
            dist_sq = dx * dx + dy * dy + dz * dz
            if dist_sq < vis_rng * vis_rng and dist_sq > 0.0001:
                dist = math.sqrt(dist_sq)
                inv_dist = 1.0 / dist
                dot_fwd = (dx * fx + dy * fy + dz * fz) * inv_dist
                prox = 1.0 - (dist / vis_rng)
                if dot_fwd > 0.5:
                    val = prox * dot_fwd
                    if val > obs_fwd:
                        obs_fwd = val
                else:
                    val = prox * (1.0 - abs(dot_fwd))
                    if val > obs_lat:
                        obs_lat = val

        # 3: Food Scent Gradient
        max_scent = 0.0
        scent_rng = self.scent_range
        for food in food_sources:
            fpos = food.get("position", [0, 0, 0])
            dx = float(fpos[0]) - px
            dy = float(fpos[1]) - py
            dz = float(fpos[2]) - pz
            dist_sq = dx * dx + dy * dy + dz * dz
            scent_rad = float(food.get("scent_radius", scent_rng))
            if dist_sq < scent_rad * scent_rad:
                dist_food = math.sqrt(dist_sq)
                scent_strength = (1.0 - (dist_food / scent_rad)) * (food.get("energy_yield", 15.0) / 20.0)
                if scent_strength > max_scent:
                    max_scent = scent_strength

        # 4: Groundspeed Perception (calibrated to [0, 6] range)
        norm_speed = min(1.0, max(0.0, current_speed / 6.0))

        # 5: Internal Energy
        norm_energy = min(1.0, max(0.0, energy / 100.0))

        # 6: Boundary Proximity
        x_min, x_max = bounds.get("x_min", -50.0), bounds.get("x_max", 50.0)
        y_min, y_max = bounds.get("y_min", 0.0), bounds.get("y_max", 60.0)
        z_min, z_max = bounds.get("z_min", -50.0), bounds.get("z_max", 50.0)

        dist_x = min(px - x_min, x_max - px)
        dist_y = min(py - y_min, y_max - py)
        dist_z = min(pz - z_min, z_max - pz)
        min_wall_dist = min(dist_x, dist_y, dist_z)

        wall_warn_range = 10.0
        boundary_prox = max(0.0, min(1.0, 1.0 - (min_wall_dist / wall_warn_range)))

        return [
            min(1.0, max(0.0, obs_fwd)),
            min(1.0, max(0.0, obs_lat)),
            min(1.0, max(0.0, max_scent)),
            norm_speed,
            norm_energy,
            boundary_prox
        ]
