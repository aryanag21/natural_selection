"""Flight Controller: Bridge Between Brain Commands, Physiology, Aerodynamics, and Spatial Dynamics.
"""
import math
import random
import numpy as np
from typing import Dict, Any, List, Optional, Tuple
from simulation.fly.physics import FlightPhysics
from simulation.fly.physiology import Physiology
from simulation.fly.sensory import SensorySystem
from simulation.fly.behaviour import BehaviourSystem
from simulation.brain.controller import BrainController, NeuralBrainController
from simulation.brain.motor import MotorCommand
from simulation.environment.spatial_grid import SpatialGrid

class FlightController:
    """Manages the full flight cycle, spatial separation, wandering, and aerodynamics."""

    def __init__(self, fly_id: str, genes: Dict[str, float], initial_pos: np.ndarray):
        self.fly_id = fly_id
        self.genes = genes

        # Genetics influences
        self.spatial_awareness = genes.get("spatial_awareness", 0.5)
        self.reaction_speed = genes.get("reaction_speed", 0.5)
        self.flight_stability = genes.get("flight_stability", 0.5)
        self.wing_strength = genes.get("wing_strength", 0.5)

        # Subsystems
        self.physics = FlightPhysics(genes, initial_position=initial_pos)
        self.physiology = Physiology(genes)
        self.sensory = SensorySystem(genes)
        self.brain: BrainController = NeuralBrainController(fly_id, genes)

        # Individual Wander & Directional Preference State
        # Seed individual PRNG deterministically from fly ID hash
        id_seed = sum(ord(c) for c in fly_id) % 100000
        self.rng = random.Random(id_seed)

        # Wander orientation targets
        self.wander_yaw = self.physics.yaw
        self.wander_pitch = 0.0
        self.target_wander_yaw = self.physics.yaw + self.rng.uniform(-1.0, 1.0)
        self.target_wander_pitch = self.rng.uniform(-0.2, 0.2)
        self.wander_timer = self.rng.uniform(0.1, 0.5)

        # Cached outputs for zero-overhead streaming
        self.last_sensory_inputs: List[float] = [0.0] * 6
        self.last_behaviour: str = "CALM"

        # Cached separation commands for frequency decoupling (15-30 Hz)
        self._neighbour_step_count: int = self.rng.randint(0, 1)
        self._cached_sep_yaw: float = 0.0
        self._cached_sep_pitch: float = 0.0
        self._cached_collision_impulse: np.ndarray = np.zeros(3, dtype=np.float64)

    def update(
        self,
        dt: float,
        timestamp: float,
        zero_speed_threshold: float,
        wind_vector: np.ndarray,
        obstacles: List[Dict[str, Any]],
        food_sources: List[Dict[str, Any]],
        bounds: Dict[str, float],
        spatial_grid: Optional[SpatialGrid] = None,
        config: Optional[Dict[str, Any]] = None
    ) -> MotorCommand:
        """Executes one simulation step: sensory perception, brain decision, spatial separation, and aerodynamics."""
        cfg = config or {}

        # 1. Update individual exploratory wander targets
        self.wander_timer -= dt
        if self.wander_timer <= 0.0:
            self.wander_timer = 0.3 + self.rng.uniform(0.2, 0.7)
            # Drift wander direction with individual bias
            wander_stride = 0.7 * (1.2 - self.flight_stability * 0.4)
            self.target_wander_yaw += self.rng.uniform(-wander_stride, wander_stride)
            self.target_wander_pitch = self.rng.uniform(-0.35, 0.35)

        # Smoothly interpolate current wander heading based on flight stability
        wander_smooth = 1.5 + (self.flight_stability * 3.5)
        self.wander_yaw += (self.target_wander_yaw - self.wander_yaw) * min(1.0, dt * wander_smooth)
        self.wander_pitch += (self.target_wander_pitch - self.wander_pitch) * min(1.0, dt * wander_smooth)

        # 2. Sensory perception (fast distance math)
        sensory_data = self.sensory.perceive(
            position=self.physics.position,
            forward_vec=self.physics.forward_vector,
            current_speed=self.physics.speed,
            energy=self.physiology.energy,
            obstacles=obstacles,
            food_sources=food_sources,
            bounds=bounds
        )
        self.last_sensory_inputs = sensory_data

        # 3. Brain processing & motor decision
        motor_cmd = self.brain.step(
            dt=dt,
            sensory_inputs=sensory_data,
            current_speed=self.physics.speed,
            zero_speed_threshold=zero_speed_threshold,
            energy=self.physiology.energy,
            fatigue=self.physiology.fatigue,
            timestamp=timestamp
        )

        # 4. Spatial separation, density response, and collision avoidance (decoupled 15-30 Hz)
        self._neighbour_step_count = (self._neighbour_step_count + 1) % 2
        if spatial_grid is not None and self._neighbour_step_count == 0:
            base_radius = cfg.get("neighbour_perception_radius", 7.0)
            eff_radius = base_radius * (0.6 + 0.8 * self.spatial_awareness)
            min_sep = cfg.get("min_separation_distance", 2.8)
            sep_strength = cfg.get("separation_strength", 1.4)
            density_strength = cfg.get("density_response_strength", 0.9)

            pos = self.physics.position
            px, py, pz = float(pos[0]), float(pos[1]), float(pos[2])
            neighbours = spatial_grid.query_radius(pos, eff_radius, exclude_item=self.fly_id)

            sep_yaw = 0.0
            sep_pitch = 0.0
            collision_impulse = np.zeros(3, dtype=np.float64)

            if neighbours:
                repel_x = 0.0
                repel_y = 0.0
                repel_z = 0.0

                # Density response: if local region is crowded (> 4 neighbours), bias away from centroid
                if len(neighbours) >= 4:
                    cx = sum(float(n[1][0]) for n in neighbours) / len(neighbours)
                    cy = sum(float(n[1][1]) for n in neighbours) / len(neighbours)
                    cz = sum(float(n[1][2]) for n in neighbours) / len(neighbours)
                    dcx = px - cx
                    dcy = py - cy
                    dcz = pz - cz
                    d_c = math.sqrt(dcx * dcx + dcy * dcy + dcz * dcz)
                    if d_c > 0.01:
                        inv_dc = 1.0 / d_c
                        repel_x += (dcx * inv_dc) * density_strength
                        repel_y += (dcy * inv_dc) * density_strength * 0.4
                        repel_z += (dcz * inv_dc) * density_strength

                # Pairwise separation for too-close neighbours
                for _, n_pos, dist in neighbours:
                    if dist < min_sep and dist > 0.001:
                        closeness = (1.0 - (dist / min_sep)) ** 2
                        inv_d = 1.0 / dist
                        nx = (px - float(n_pos[0])) * inv_d
                        ny = (py - float(n_pos[1])) * inv_d
                        nz = (pz - float(n_pos[2])) * inv_d

                        repel_x += nx * closeness * sep_strength
                        repel_y += ny * closeness * sep_strength
                        repel_z += nz * closeness * sep_strength

                        # Body collision avoidance
                        body_dist = self.physics.radius * 2.0
                        if dist < body_dist:
                            overlap = (body_dist - dist) * 1.5
                            collision_impulse[0] += nx * overlap
                            collision_impulse[1] += ny * overlap
                            collision_impulse[2] += nz * overlap

                repel_sq = repel_x * repel_x + repel_y * repel_y + repel_z * repel_z
                if repel_sq > 0.001:
                    repel_mag = math.sqrt(repel_sq)
                    # Desired heading away from neighbours
                    target_yaw = math.atan2(repel_x, repel_z)
                    yaw_diff = (target_yaw - self.physics.yaw + math.pi) % (2.0 * math.pi) - math.pi
                    resp = (0.5 + 0.8 * self.reaction_speed)
                    sep_yaw = max(-1.0, min(1.0, yaw_diff * 1.5)) * resp
                    sep_pitch = max(-0.8, min(0.8, (repel_y / repel_mag) * 1.2)) * resp

            self._cached_sep_yaw = sep_yaw
            self._cached_sep_pitch = sep_pitch
            self._cached_collision_impulse = collision_impulse
        else:
            sep_yaw = self._cached_sep_yaw
            sep_pitch = self._cached_sep_pitch
            collision_impulse = self._cached_collision_impulse

        # Apply soft collision impulse directly to physics velocity to prevent overlapping bodies
        if np.any(collision_impulse):
            self.physics.velocity += collision_impulse * (dt * 6.0)

        # 5. Composite Steering: Brain Motor + Exploration Wander + Spatial Separation
        wander_weight = cfg.get("wander_strength", 0.65)
        # Wander yaw difference
        w_yaw_diff = (self.wander_yaw - self.physics.yaw + math.pi) % (2.0 * math.pi) - math.pi
        wander_yaw_torque = max(-1.0, min(1.0, w_yaw_diff * 1.2)) * wander_weight
        wander_pitch_torque = (self.wander_pitch - self.physics.pitch) * wander_weight * 0.8

        # Blend steering commands: separation overrides wander when active
        if abs(sep_yaw) > 0.1:
            total_yaw = motor_cmd.yaw_torque * 0.4 + sep_yaw * 0.9 + wander_yaw_torque * 0.2
            total_pitch = motor_cmd.pitch_torque * 0.4 + sep_pitch * 0.8 + wander_pitch_torque * 0.2
        else:
            total_yaw = motor_cmd.yaw_torque * 0.5 + wander_yaw_torque * 0.7
            total_pitch = motor_cmd.pitch_torque * 0.5 + wander_pitch_torque * 0.5

        # Clamp total steering torques
        final_yaw = max(-1.0, min(1.0, total_yaw))
        final_pitch = max(-1.0, min(1.0, total_pitch))

        # 6. Physiology update (energy expenditure & fatigue accumulation)
        avg_thrust = (motor_cmd.thrust_left + motor_cmd.thrust_right) * 0.5
        self.physiology.update(
            dt=dt,
            thrust_level=avg_thrust,
            frequency_boost=motor_cmd.frequency_boost,
            is_emergency=motor_cmd.emergency_burst
        )

        # 7. Integrate physical movement (thrust throttled by energy and fatigue)
        if self.physiology.energy < 25.0:
            energy_throttle = max(0.04, self.physiology.energy / 25.0)
        else:
            energy_throttle = 1.0

        fatigue_throttle = max(0.2, 1.0 - (self.physiology.fatigue / 120.0))
        effective_thrust = avg_thrust * energy_throttle * fatigue_throttle

        self.physics.step(
            dt=dt,
            thrust_command=effective_thrust,
            pitch_command=final_pitch,
            yaw_command=final_yaw,
            wind_vector=wind_vector,
            bounds=bounds
        )

        # 8. Food absorption if within feeding radius
        for food in food_sources:
            food_pos = food.get("position", [0, 0, 0])
            dx = float(food_pos[0]) - float(self.physics.position[0])
            dy = float(food_pos[1]) - float(self.physics.position[1])
            dz = float(food_pos[2]) - float(self.physics.position[2])
            dist_sq = dx * dx + dy * dy + dz * dz
            rad = float(food.get("radius", 4.0))
            if dist_sq < rad * rad:
                self.physiology.feed(float(food.get("replenish_rate", 0.5)) * dt * 4.0)

        # 9. Classify and cache macroscopic behaviour
        telemetry = self.brain.get_telemetry(timestamp)
        self.last_behaviour = BehaviourSystem.classify(
            fear=telemetry.fear,
            urgency=telemetry.urgency,
            energy=self.physiology.energy,
            fatigue=self.physiology.fatigue,
            sensory_inputs=self.last_sensory_inputs
        )

        return motor_cmd
