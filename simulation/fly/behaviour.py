"""Behaviour Classification & State Machine.
"""
from typing import Dict, Any

STATE_CALM = "CALM"
STATE_FORAGING = "FORAGING"
STATE_EVADING = "EVADING"
STATE_PANIC = "PANIC_BURST"
STATE_EXHAUSTED = "EXHAUSTED"

class BehaviourSystem:
    """Classifies observable macroscopic behaviour from internal and sensory states."""

    @staticmethod
    def classify(
        fear: float,
        urgency: float,
        energy: float,
        fatigue: float,
        sensory_inputs: list[float]
    ) -> str:
        if energy < 15.0 or fatigue > 85.0:
            return STATE_EXHAUSTED

        if urgency > 65.0 or fear > 70.0:
            return STATE_PANIC

        # Sensory inputs: [obs_fwd, obs_lat, scent, speed, energy, boundary]
        if len(sensory_inputs) >= 6:
            if sensory_inputs[0] > 0.5 or sensory_inputs[5] > 0.6:
                return STATE_EVADING
            if sensory_inputs[2] > 0.35:
                return STATE_FORAGING

        return STATE_CALM
