"""Food Sources with Olfactory Plumes.
"""
from typing import List, Dict, Any

def get_default_food_sources() -> List[Dict[str, Any]]:
    return [
        {
            "id": "food_plume_1",
            "position": [-20.0, 15.0, -15.0],
            "radius": 4.5,
            "scent_radius": 28.0,
            "replenish_rate": 0.5,
            "energy_yield": 18.0,
            "color": "#10b981"
        },
        {
            "id": "food_plume_2",
            "position": [24.0, 22.0, 18.0],
            "radius": 4.5,
            "scent_radius": 28.0,
            "replenish_rate": 0.5,
            "energy_yield": 18.0,
            "color": "#10b981"
        },
        {
            "id": "food_plume_3",
            "position": [0.0, 28.0, 0.0],
            "radius": 5.0,
            "scent_radius": 32.0,
            "replenish_rate": 0.7,
            "energy_yield": 22.0,
            "color": "#10b981"
        },
        {
            "id": "food_plume_4",
            "position": [-22.0, 12.0, 22.0],
            "radius": 3.8,
            "scent_radius": 22.0,
            "replenish_rate": 0.4,
            "energy_yield": 15.0,
            "color": "#10b981"
        },
        {
            "id": "food_plume_5",
            "position": [20.0, 14.0, -22.0],
            "radius": 3.8,
            "scent_radius": 22.0,
            "replenish_rate": 0.4,
            "energy_yield": 15.0,
            "color": "#10b981"
        }
    ]
