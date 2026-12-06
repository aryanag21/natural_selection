"""Fly Physiology: Energy Expenditure, Fatigue, and Muscle Power.
"""
from typing import Dict, Any

class Physiology:
    """Simulates metabolic rate, wing muscle fatigue, and energy consumption."""

    def __init__(self, genes: Dict[str, float]):
        self.wing_strength = genes.get("wing_strength", 0.5)
        self.wing_endurance = genes.get("wing_endurance", 0.5)
        self.wing_frequency = genes.get("wing_frequency", 0.5)
        self.energy_efficiency = genes.get("energy_efficiency", 0.5)
        self.body_mass = genes.get("body_mass", 0.5)

        # Dynamic state (0.0 to 100.0)
        self.energy: float = 100.0
        self.fatigue: float = 0.0

    def update(
        self,
        dt: float,
        thrust_level: float,
        frequency_boost: float,
        is_emergency: bool
    ) -> None:
        """Update energy consumption and fatigue accumulation."""
        # 1. Base basal metabolic rate (scaled by body mass)
        mass_factor = 0.7 + (self.body_mass * 0.6)
        basal_rate = 0.20 * mass_factor

        # 2. Flight muscle mechanical cost
        # Efficiency reduces cost: range [0.5, 1.5]
        eff_mult = 1.5 - (self.energy_efficiency * 0.8)
        freq_cost = 0.4 * (0.5 + self.wing_frequency) * frequency_boost
        thrust_cost = 0.8 * (thrust_level ** 1.3) * (0.8 + 0.4 * self.wing_strength)
        emergency_cost = 1.5 if is_emergency else 0.0

        total_burn = (basal_rate + freq_cost + thrust_cost + emergency_cost) * eff_mult * dt
        self.energy = max(0.0, self.energy - total_burn)

        # 3. Fatigue dynamics
        # High endurance reduces fatigue accumulation rate
        endurance_factor = 1.5 - (self.wing_endurance * 0.9)
        if thrust_level > 0.6 or is_emergency:
            fatigue_gain = (thrust_level - 0.5) * 1.5 * endurance_factor * dt
            self.fatigue = min(100.0, self.fatigue + fatigue_gain)
        else:
            # Muscle recovery during low effort
            recovery_rate = (0.2 + 0.4 * self.wing_endurance) * dt
            self.fatigue = max(0.0, self.fatigue - recovery_rate)

    def feed(self, amount: float) -> None:
        """Ingest food nutrients and replenish energy."""
        self.energy = min(100.0, self.energy + amount)
