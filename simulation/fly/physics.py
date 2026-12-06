"""3D Aerodynamic Flight Physics Engine for Individual Flies.
"""
import math
import numpy as np
from typing import Dict, Any, Tuple, Optional

class FlightPhysics:
    """Computes realistic 3D aerodynamic forces, drag, lift, and kinematic updates."""

    def __init__(
        self,
        genes: Dict[str, float],
        initial_position: Optional[np.ndarray] = None,
        initial_velocity: Optional[np.ndarray] = None
    ):
        # Genetically determined physical parameters
        self.wing_strength = genes.get("wing_strength", 0.5)
        self.flight_stability = genes.get("flight_stability", 0.5)
        self.body_mass = genes.get("body_mass", 0.5)

        # Physical constants
        # Mass: [0.08, 0.25] arbitrary mass units
        self.mass = 0.08 + (self.body_mass * 0.17)
        # Max force potential scaled by wing_strength: [1.2, 4.5]
        self.max_thrust_force = 1.2 + (self.wing_strength * 3.3)
        # Aerodynamic drag coefficient: damped by flight_stability
        self.drag_coefficient = 0.18 + (1.0 - self.flight_stability) * 0.12

        # 3D Kinematics State
        self.position = initial_position if initial_position is not None else np.zeros(3, dtype=np.float64)
        self.velocity = initial_velocity if initial_velocity is not None else np.array([0.5, 0.0, 0.5], dtype=np.float64)
        self.acceleration = np.zeros(3, dtype=np.float64)

        # Orientation: Euler angles (radians)
        self.yaw = float(np.arctan2(self.velocity[0], max(0.001, self.velocity[2])))
        self.pitch = 0.0
        self.roll = 0.0

        # Collision radius
        self.radius = 0.6 + (self.body_mass * 0.4)

    @property
    def speed(self) -> float:
        """Current scalar speed in units per second."""
        return float(np.linalg.norm(self.velocity))

    @property
    def forward_vector(self) -> np.ndarray:
        """Normalized 3D forward heading vector."""
        cp = math.cos(self.pitch)
        sp = math.sin(self.pitch)
        cy = math.cos(self.yaw)
        sy = math.sin(self.yaw)
        return np.array([sy * cp, sp, cy * cp], dtype=np.float64)

    def step(
        self,
        dt: float,
        thrust_command: float,
        pitch_command: float,
        yaw_command: float,
        wind_vector: np.ndarray,
        bounds: Dict[str, float]
    ) -> None:
        """Integrate forces over timestep dt using semi-implicit Euler."""
        # 1. Update angular orientation from steering torque
        # Stability damps rapid rotational snapping
        rot_rate = 3.5 + (1.0 - self.flight_stability) * 2.5
        self.yaw += yaw_command * rot_rate * dt
        self.pitch = np.clip(self.pitch + pitch_command * rot_rate * dt, -math.pi / 3, math.pi / 3)
        self.roll = -yaw_command * 0.5

        # 2. Forward thrust vector
        fwd = self.forward_vector
        thrust_magnitude = thrust_command * self.max_thrust_force
        thrust_force = fwd * thrust_magnitude

        # 3. Aerodynamic drag resisting relative airspeed
        as_x = self.velocity[0] - wind_vector[0]
        as_y = self.velocity[1] - wind_vector[1]
        as_z = self.velocity[2] - wind_vector[2]
        speed_val = math.sqrt(as_x * as_x + as_y * as_y + as_z * as_z)
        drag_mult = -self.drag_coefficient * speed_val
        drag_force = np.array([drag_mult * as_x, drag_mult * as_y, drag_mult * as_z], dtype=np.float64)

        # 4. Aerodynamic lift (balances gravity at cruising speed ~ 3.0 u/s)
        lift_magnitude = (0.35 * self.mass) * (speed_val ** 1.3)
        lift_force = np.array([0.0, lift_magnitude, 0.0], dtype=np.float64)

        # 5. Gravity
        gravity_force = np.array([0.0, -1.5 * self.mass, 0.0], dtype=np.float64)

        # 6. Sum total forces and compute acceleration (F = m*a)
        total_force = thrust_force + drag_force + lift_force + gravity_force
        self.acceleration = total_force / self.mass

        # 7. Integrate velocity and position
        self.velocity += self.acceleration * dt

        # Speed clamp
        cur_speed = math.sqrt(self.velocity[0]**2 + self.velocity[1]**2 + self.velocity[2]**2)
        max_speed = 7.5
        if cur_speed > max_speed:
            self.velocity *= (max_speed / cur_speed)

        self.position += self.velocity * dt

        # 8. Boundary collision handling & containment
        self._enforce_bounds(bounds)

    def _enforce_bounds(self, b: Dict[str, float]) -> None:
        """Soft elastic boundary repulsion and clamping to keep flies within the arena."""
        x_min, x_max = b.get("x_min", -50.0), b.get("x_max", 50.0)
        y_min, y_max = b.get("y_min", 0.0), b.get("y_max", 60.0)
        z_min, z_max = b.get("z_min", -50.0), b.get("z_max", 50.0)

        margin = 3.0
        rebound = -0.55

        if self.position[0] < x_min + margin:
            self.position[0] = x_min + margin
            self.velocity[0] = abs(self.velocity[0]) * 0.55
            self.yaw += 0.5
        elif self.position[0] > x_max - margin:
            self.position[0] = x_max - margin
            self.velocity[0] = -abs(self.velocity[0]) * 0.55
            self.yaw -= 0.5

        if self.position[1] < y_min + margin:
            self.position[1] = y_min + margin
            self.velocity[1] = abs(self.velocity[1]) * 0.7
            self.pitch = max(0.1, self.pitch)
        elif self.position[1] > y_max - margin:
            self.position[1] = y_max - margin
            self.velocity[1] = -abs(self.velocity[1]) * 0.7
            self.pitch = min(-0.1, self.pitch)

        if self.position[2] < z_min + margin:
            self.position[2] = z_min + margin
            self.velocity[2] = abs(self.velocity[2]) * 0.55
            self.yaw += 0.5
        elif self.position[2] > z_max - margin:
            self.position[2] = z_max - margin
            self.velocity[2] = -abs(self.velocity[2]) * 0.55
            self.yaw -= 0.5
