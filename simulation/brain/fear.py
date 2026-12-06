"""Fear, Urgency, and Instability Dynamics.
"""
from typing import Dict, Any

class FearSystem:
    """Manages fear, urgency, instability, and emergency reflexes.

    Feedback dynamics:
    - Speed falling below panic_threshold causes urgency and fear to ramp up.
    - Fear sensitivity multiplies how aggressively fear reacts.
    - Higher instability drives unpredictable erratic flight corrections.
    - Panic intensity triggers emergency motor bursts.
    - Recovery rate calms fear when safe flight velocity is restored.
    """

    def __init__(self, genes: Dict[str, float]):
        self.fear_sensitivity = genes.get("fear_sensitivity", 0.5)
        self.panic_threshold = genes.get("panic_threshold", 0.5)
        self.panic_intensity = genes.get("panic_intensity", 0.5)
        self.recovery_rate = genes.get("recovery_rate", 0.5)

        # Internal state variables (0.0 to 100.0)
        self.fear: float = 10.0
        self.urgency: float = 10.0
        self.instability: float = 5.0
        self.sensory_stimulation: float = 20.0
        self.panic_active: bool = False

    def update(
        self,
        dt: float,
        speed: float,
        zero_speed_threshold: float,
        sensory_stim: float,
        fatigue: float
    ) -> None:
        """Update fear and urgency based on physical movement and sensory inputs."""
        self.sensory_stimulation = max(0.0, min(100.0, sensory_stim))

        # Effective panic threshold mapped from gene [0.0, 1.0] -> [0.15, 1.2]
        effective_panic_speed = zero_speed_threshold + (self.panic_threshold * 1.0)

        # 1. Motion deficit detection
        if speed < effective_panic_speed:
            # Deficit ratio (1.0 = completely stopped, 0.0 = at threshold)
            deficit = (effective_panic_speed - speed) / max(0.001, effective_panic_speed)
            deficit = max(0.0, min(1.0, deficit))

            # Fear ramp up scaled by fear_sensitivity (range 0.5 to 2.5)
            sensitivity_mult = 0.5 + (self.fear_sensitivity * 2.0)
            urgency_gain = deficit * 90.0 * sensitivity_mult * dt
            fear_gain = deficit * 75.0 * sensitivity_mult * dt

            self.urgency = min(100.0, self.urgency + urgency_gain)
            self.fear = min(100.0, self.fear + fear_gain)
            self.instability = min(100.0, self.instability + (deficit * 50.0 * dt))

            if self.urgency > 65.0:
                self.panic_active = True
        else:
            # Recovery: Velocity is safe, calm down based on recovery_rate
            recovery_mult = 0.3 + (self.recovery_rate * 1.5)
            self.urgency = max(5.0, self.urgency - (25.0 * recovery_mult * dt))
            self.fear = max(5.0, self.fear - (20.0 * recovery_mult * dt))
            self.instability = max(0.0, self.instability - (30.0 * recovery_mult * dt))

            if self.urgency < 40.0:
                self.panic_active = False

        # Fatigue inflates instability slightly
        if fatigue > 70.0:
            self.instability = min(100.0, self.instability + (0.15 * (fatigue - 70.0) * dt))

    def get_motor_modifiers(self) -> Dict[str, float]:
        """Provides multipliers for motor thrust and erratic steering."""
        # Calm baseline: 1.0
        # High fear/urgency increases thrust intensity up to 2.5x
        burst_factor = 1.0 + (self.urgency / 100.0) * (self.panic_intensity * 1.8)
        steering_jitter = (self.instability / 100.0) * 0.8
        return {
            "thrust_multiplier": burst_factor,
            "steering_jitter": steering_jitter,
            "panic_active": 1.0 if self.panic_active else 0.0
        }
