"""Motor Command Generation.
"""
from dataclasses import dataclass
from typing import Dict, Any

@dataclass
class MotorCommand:
    thrust_left: float      # [0.0, 1.0]
    thrust_right: float     # [0.0, 1.0]
    pitch_torque: float     # [-1.0, 1.0]
    yaw_torque: float       # [-1.0, 1.0]
    roll_torque: float      # [-1.0, 1.0]
    emergency_burst: bool   # Flag for emergency reflex
    frequency_boost: float  # Multiplier for wing oscillation

class MotorSystem:
    """Translates neural and fear signals into physical flight motor commands."""

    def __init__(self, genes: Dict[str, float]):
        self.wing_strength = genes.get("wing_strength", 0.5)
        self.wing_frequency = genes.get("wing_frequency", 0.5)

    def process(
        self,
        raw_thrust: float,
        raw_pitch: float,
        raw_yaw: float,
        fear_modifiers: Dict[str, float]
    ) -> MotorCommand:
        """Produce concrete motor output commands."""
        thrust_mult = fear_modifiers.get("thrust_multiplier", 1.0)
        jitter = fear_modifiers.get("steering_jitter", 0.0)
        is_panic = fear_modifiers.get("panic_active", 0.0) > 0.5

        # Differential wing thrust gives yaw/roll turning
        base_thrust = max(0.1, min(1.0, raw_thrust)) * thrust_mult

        # Steering torque with instability jitter
        yaw = max(-1.0, min(1.0, raw_yaw + (jitter * (0.5 - raw_thrust))))
        pitch = max(-1.0, min(1.0, raw_pitch))
        roll = yaw * 0.4

        left_thrust = max(0.0, min(1.0, base_thrust - (yaw * 0.25)))
        right_thrust = max(0.0, min(1.0, base_thrust + (yaw * 0.25)))

        freq_boost = 1.0 + (0.5 * self.wing_frequency) + (0.8 if is_panic else 0.0)

        return MotorCommand(
            thrust_left=left_thrust,
            thrust_right=right_thrust,
            pitch_torque=pitch,
            yaw_torque=yaw,
            roll_torque=roll,
            emergency_burst=is_panic,
            frequency_boost=freq_boost
        )
