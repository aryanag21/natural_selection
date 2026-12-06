"""Obstacles in the 3D Simulation Arena.
"""
from typing import List, Dict, Any

def get_default_obstacles() -> List[Dict[str, Any]]:
    return [
        {
            "id": "obs_pillar_1",
            "type": "cylinder",
            "position": [-12.0, 20.0, -8.0],
            "radius": 3.0,
            "height": 40.0,
            "color": "#3b82f6"
        },
        {
            "id": "obs_pillar_2",
            "type": "cylinder",
            "position": [16.0, 20.0, 12.0],
            "radius": 3.5,
            "height": 40.0,
            "color": "#3b82f6"
        },
        {
            "id": "obs_sphere_center",
            "type": "sphere",
            "position": [0.0, 42.0, 0.0],
            "radius": 4.5,
            "color": "#6366f1"
        },
        {
            "id": "obs_block_left",
            "type": "box",
            "position": [-28.0, 15.0, 5.0],
            "size": [6.0, 30.0, 6.0],
            "color": "#8b5cf6"
        },
        {
            "id": "obs_block_right",
            "type": "box",
            "position": [28.0, 15.0, -10.0],
            "size": [6.0, 30.0, 6.0],
            "color": "#8b5cf6"
        }
    ]
