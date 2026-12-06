"""Fly Entity Definition.
"""
import uuid
import numpy as np
from typing import Dict, Any, Optional, List
from simulation.genetics.genome import Genome
from simulation.fly.flight_controller import FlightController
from simulation.fly.behaviour import BehaviourSystem

class Fly:
    """An individual simulated fly in the ecosystem."""

    def __init__(
        self,
        genome: Optional[Genome] = None,
        fly_id: Optional[str] = None,
        initial_position: Optional[np.ndarray] = None,
        birth_time: float = 0.0,
        generation: int = 1
    ):
        self.id = fly_id or f"fly_{uuid.uuid4().hex[:8]}"
        self.genome = genome or Genome.random(generation=generation)
        self.birth_time = birth_time
        self.death_time: Optional[float] = None
        self.is_alive = True
        self.cause_of_death: Optional[str] = None

        # Position initialization
        if initial_position is None:
            initial_position = np.array([
                np.random.uniform(-30.0, 30.0),
                np.random.uniform(10.0, 45.0),
                np.random.uniform(-30.0, 30.0)
            ], dtype=np.float64)

        # Subsystems
        self.controller = FlightController(self.id, self.genome.genes, initial_position)

        # Zero-movement tracking for terminal explosion
        self.zero_movement_timer: float = 0.0

        # Reproduction state
        self.reproduction_cooldown: float = 0.0
        self.offspring_count: int = 0

        # Terminal explosion event snapshot (populated upon death)
        self.terminal_event: Optional[Dict[str, Any]] = None

    @property
    def generation(self) -> int:
        return self.genome.generation

    @property
    def parent_a_id(self) -> Optional[str]:
        return self.genome.parent_a_id

    @property
    def parent_b_id(self) -> Optional[str]:
        return self.genome.parent_b_id

    def age(self, current_time: float) -> float:
        """Current age in seconds."""
        if self.death_time is not None:
            return round(self.death_time - self.birth_time, 2)
        return round(current_time - self.birth_time, 2)

    def is_eligible_to_reproduce(self, current_time: float, maturity_age: float = 5.0) -> bool:
        """Check if fly can reproduce."""
        return (
            self.is_alive and
            self.age(current_time) >= maturity_age and
            self.reproduction_cooldown <= 0.0 and
            self.controller.physiology.energy > 40.0
        )

    def step(
        self,
        dt: float,
        timestamp: float,
        config: Dict[str, Any],
        wind_vector: np.ndarray,
        obstacles: List[Dict[str, Any]],
        food_sources: List[Dict[str, Any]],
        bounds: Dict[str, float],
        spatial_grid: Optional[Any] = None
    ) -> Optional[Dict[str, Any]]:
        """Advance fly by dt. Returns terminal event if death occurred, else None."""
        if not self.is_alive:
            return None

        # Decrement cooldown
        if self.reproduction_cooldown > 0:
            self.reproduction_cooldown = max(0.0, self.reproduction_cooldown - dt)

        zero_threshold = config.get("zero_movement_threshold", 0.08)
        grace_period = config.get("zero_movement_grace_period", 1.5)

        # 1. Update controller
        motor_cmd = self.controller.update(
            dt=dt,
            timestamp=timestamp,
            zero_speed_threshold=zero_threshold,
            wind_vector=wind_vector,
            obstacles=obstacles,
            food_sources=food_sources,
            bounds=bounds,
            spatial_grid=spatial_grid,
            config=config
        )

        speed = self.controller.physics.speed
        energy = self.controller.physiology.energy

        # 2. Check Terminal Conditions
        # Primary fictional constraint: Must maintain movement
        is_stalled = (speed < zero_threshold) or (energy <= 0.0)
        if is_stalled:
            self.zero_movement_timer += dt
            if self.zero_movement_timer >= grace_period:
                reason = "ZERO_MOVEMENT_STALL" if speed < zero_threshold else "ENERGY_DEPLETION_STALL"
                return self.trigger_terminal_event(timestamp, reason)
        else:
            # Gradually reset timer when moving safely
            self.zero_movement_timer = max(0.0, self.zero_movement_timer - dt * 2.0)

        return None

    def trigger_terminal_event(self, timestamp: float, reason: str) -> Dict[str, Any]:
        """Triggers the terminal explosion event and marks fly deceased."""
        self.is_alive = False
        self.death_time = timestamp
        self.cause_of_death = reason

        telemetry = self.controller.brain.get_telemetry(timestamp)
        pos = self.controller.physics.position
        vel = self.controller.physics.velocity

        self.terminal_event = {
            "id": f"explosion_{int(timestamp * 1000)}_{self.id}",
            "fly_id": self.id,
            "is_alive": False,
            "genome_id": self.genome.id,
            "timestamp": round(timestamp, 3),
            "lifespan": self.age(timestamp),
            "cause": reason,
            "final_position": [round(float(pos[0]), 3), round(float(pos[1]), 3), round(float(pos[2]), 3)],
            "final_velocity": [round(float(vel[0]), 3), round(float(vel[1]), 3), round(float(vel[2]), 3)],
            "final_speed": round(self.controller.physics.speed, 3),
            "final_fear": round(telemetry.fear, 2),
            "final_urgency": round(telemetry.urgency, 2),
            "final_energy": round(self.controller.physiology.energy, 2),
            "generation": self.generation,
            "particle_count": 32,
            "intensity": 1.0,
            "genome": self.genome.to_dict(),
            "offspring_count": self.offspring_count
        }
        return self.terminal_event

    def to_summary_dict(self, timestamp: float) -> Dict[str, Any]:
        """Compact dictionary for real-time streaming."""
        pos = self.controller.physics.position
        vel = self.controller.physics.velocity
        telemetry = self.controller.brain.get_telemetry(timestamp)

        return {
            "id": self.id,
            "position": [round(float(pos[0]), 2), round(float(pos[1]), 2), round(float(pos[2]), 2)],
            "velocity": [round(float(vel[0]), 2), round(float(vel[1]), 2), round(float(vel[2]), 2)],
            "speed": round(self.controller.physics.speed, 2),
            "orientation": [
                round(float(self.controller.physics.pitch), 2),
                round(float(self.controller.physics.yaw), 2),
                round(float(self.controller.physics.roll), 2)
            ],
            "fear": round(telemetry.fear, 1),
            "urgency": round(telemetry.urgency, 1),
            "energy": round(self.controller.physiology.energy, 1),
            "fatigue": round(self.controller.physiology.fatigue, 1),
            "generation": self.generation,
            "behaviour": self.controller.last_behaviour,
            "is_alive": self.is_alive
        }

    def to_detailed_dict(self, timestamp: float) -> Dict[str, Any]:
        """Comprehensive dictionary for the Fly Inspector."""
        summary = self.to_summary_dict(timestamp)
        telemetry = self.controller.brain.get_telemetry(timestamp)

        summary.update({
            "birth_time": round(self.birth_time, 2),
            "death_time": round(self.death_time, 2) if self.death_time is not None else None,
            "age": self.age(timestamp),
            "cause_of_death": self.cause_of_death,
            "parent_a_id": self.parent_a_id,
            "parent_b_id": self.parent_b_id,
            "offspring_count": self.offspring_count,
            "genome": self.genome.to_dict(),
            "brain_telemetry": telemetry.to_dict(),
            "physiology": {
                "energy": round(self.controller.physiology.energy, 2),
                "fatigue": round(self.controller.physiology.fatigue, 2),
                "mass": round(self.controller.physics.mass, 3),
                "drag_coefficient": round(self.controller.physics.drag_coefficient, 3),
                "max_thrust_force": round(self.controller.physics.max_thrust_force, 3)
            }
        })
        return summary
