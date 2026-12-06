"""Brain Controller Interface and Standard Neural Controller Implementation.
"""
from abc import ABC, abstractmethod
from typing import Dict, Any, List, Optional
from simulation.brain.neural_activity import BrainTelemetry, NeuronUnitState
from simulation.brain.fear import FearSystem
from simulation.brain.motor import MotorSystem, MotorCommand
from simulation.brain.neural_network import NeuralNetwork

class BrainController(ABC):
    """Abstract base class for all fly brain controllers."""

    @abstractmethod
    def step(
        self,
        dt: float,
        sensory_inputs: List[float],
        current_speed: float,
        zero_speed_threshold: float,
        energy: float,
        fatigue: float,
        timestamp: float
    ) -> MotorCommand:
        """Process one time step and return motor commands."""
        pass

    @abstractmethod
    def get_telemetry(self, timestamp: float) -> BrainTelemetry:
        """Get live brain activity and region activation telemetry."""
        pass


class NeuralBrainController(BrainController):
    """Default high-performance computational neural controller."""

    def __init__(self, fly_id: str, genes: Dict[str, float]):
        self.fly_id = fly_id
        self.genes = genes
        self.network = NeuralNetwork(genes)
        self.fear_system = FearSystem(genes)
        self.motor_system = MotorSystem(genes)
        self._last_telemetry: Optional[BrainTelemetry] = None

    def step(
        self,
        dt: float,
        sensory_inputs: List[float],
        current_speed: float,
        zero_speed_threshold: float,
        energy: float,
        fatigue: float,
        timestamp: float
    ) -> MotorCommand:
        # 1. Update internal fear/urgency feedback
        sensory_stim = (sum(sensory_inputs[:3]) / max(1.0, len(sensory_inputs[:3]))) * 100.0
        self.fear_system.update(
            dt=dt,
            speed=current_speed,
            zero_speed_threshold=zero_speed_threshold,
            sensory_stim=sensory_stim,
            fatigue=fatigue
        )

        # 2. Forward pass through neural network
        raw_thrust, raw_pitch, raw_yaw, emergency_burst = self.network.forward(sensory_inputs, dt)

        # 3. Apply fear modifiers into motor system
        fear_modifiers = self.fear_system.get_motor_modifiers()
        if emergency_burst > 0.6:
            fear_modifiers["panic_active"] = 1.0

        motor_cmd = self.motor_system.process(
            raw_thrust=raw_thrust,
            raw_pitch=raw_pitch,
            raw_yaw=raw_yaw,
            fear_modifiers=fear_modifiers
        )

        # Store lightweight state for fast access without full telemetry object churn
        self._last_energy = energy
        self._last_fatigue = fatigue
        self._last_timestamp = timestamp
        self._last_telemetry = None  # Computed lazily on demand
        return motor_cmd

    def _generate_telemetry(self, timestamp: float, energy: float, fatigue: float) -> BrainTelemetry:
        units = self.network.get_unit_states()

        # Compute average activation per region
        region_sums: Dict[str, float] = {}
        region_counts: Dict[str, int] = {}
        for u in units:
            region_sums[u.region] = region_sums.get(u.region, 0.0) + u.activation
            region_counts[u.region] = region_counts.get(u.region, 0) + 1

        region_activity = {
            r: region_sums[r] / max(1, region_counts[r])
            for r in region_sums
        }

        return BrainTelemetry(
            fly_id=self.fly_id,
            timestamp=timestamp,
            model_type="SIMPLIFIED_NEURAL_CONTROLLER",
            units=units,
            region_activity=region_activity,
            fear=self.fear_system.fear,
            urgency=self.fear_system.urgency,
            instability=self.fear_system.instability,
            energy=energy,
            fatigue=fatigue,
            sensory_stimulation=self.fear_system.sensory_stimulation
        )

    def get_telemetry(self, timestamp: float) -> BrainTelemetry:
        if self._last_telemetry is None:
            self._last_telemetry = self._generate_telemetry(
                timestamp=getattr(self, "_last_timestamp", timestamp),
                energy=getattr(self, "_last_energy", 100.0),
                fatigue=getattr(self, "_last_fatigue", 0.0)
            )
        return self._last_telemetry
