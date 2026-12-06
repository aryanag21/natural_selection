"""Environment Module: Re-exports Environment domain and subcomponents.
"""
from simulation.environment import (
    Environment,
    WindSystem,
    EnvironmentalEvent,
    get_default_obstacles,
    get_default_food_sources
)

__all__ = ["Environment", "WindSystem", "EnvironmentalEvent", "get_default_obstacles", "get_default_food_sources"]
