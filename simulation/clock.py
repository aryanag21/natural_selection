"""Simulation Clock and Execution Speed Controller.
"""
import time

class SimulationClock:
    """Controls simulation progression, speed multiplier, and pause/resume states."""

    def __init__(self, base_dt: float = 0.05, speed_multiplier: float = 1.0):
        self.base_dt = base_dt
        self.speed_multiplier = speed_multiplier
        self.sim_time: float = 0.0
        self.tick_count: int = 0
        self.is_paused: bool = False
        self.wall_time_last = time.time()

    @property
    def effective_dt(self) -> float:
        """Effective delta time scaled by speed multiplier."""
        return self.base_dt * self.speed_multiplier

    def advance(self) -> float:
        """Advance clock by one tick if not paused. Returns effective dt."""
        if self.is_paused:
            return 0.0
        dt = self.effective_dt
        self.sim_time += dt
        self.tick_count += 1
        return dt

    def pause(self) -> None:
        self.is_paused = True

    def resume(self) -> None:
        self.is_paused = False

    def toggle_pause(self) -> bool:
        self.is_paused = not self.is_paused
        return self.is_paused

    def set_speed(self, multiplier: float) -> None:
        self.speed_multiplier = max(0.1, min(10.0, float(multiplier)))

    def reset(self) -> None:
        self.sim_time = 0.0
        self.tick_count = 0
        self.is_paused = False
