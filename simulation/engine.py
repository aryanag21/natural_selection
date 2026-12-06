"""Master Authoritative Simulation Engine.
"""
import json
import os
import time
import random
import numpy as np
from typing import Dict, Any, List, Optional, Tuple
from simulation.clock import SimulationClock
from simulation.environment import Environment
from simulation.environment.spatial_grid import SpatialGrid
from simulation.population import Population
from simulation.fly.fly import Fly
from simulation.evolution.genealogy import GenealogyGraph
from simulation.evolution.population_manager import PopulationManager
from simulation.evolution.statistics import compute_population_metrics
from simulation.lifecycle import LifecycleManager
from simulation.simulation_state import SimulationFrame

class SimulationEngine:
    """Orchestrates physical, biological, genetic, and evolutionary simulation cycles."""

    def __init__(
        self,
        sim_config: Optional[Dict[str, Any]] = None,
        gen_config: Optional[Dict[str, Any]] = None,
        env_config: Optional[Dict[str, Any]] = None
    ):
        # Load or default configs
        self.sim_config = sim_config or self._load_default_config("simulation.json")
        self.gen_config = gen_config or self._load_default_config("genetics.json")
        self.env_config = env_config or self._load_default_config("environment.json")

        # Merge configs for population manager
        self.merged_config = {**self.sim_config, **self.gen_config}

        # Seed RNG
        seed = self.sim_config.get("random_seed", 42)
        random.seed(seed)
        np.random.seed(seed)

        # Core subsystems
        self.clock = SimulationClock(
            base_dt=self.sim_config.get("time_step", 0.05),
            speed_multiplier=self.sim_config.get("speed_multiplier", 1.0)
        )
        self.environment = Environment(self.env_config)
        self.population = Population()
        self.genealogy = GenealogyGraph()
        self.pop_manager = PopulationManager(self.merged_config, self.genealogy)
        self.lifecycle = LifecycleManager(self.population, self.pop_manager)
        self.spatial_grid = SpatialGrid(cell_size=8.0)

        # Event buffers for real-time streaming
        self._pending_explosions: List[Dict[str, Any]] = []
        self._pending_births: List[Dict[str, Any]] = []
        self.events_log: List[Dict[str, Any]] = []

        # Metrics cache
        self.latest_metrics: Dict[str, Any] = {}

        # Initialize initial population of 100 flies
        self.initialize_population(count=self.sim_config.get("initial_population", 100), seed=seed)

    def _load_default_config(self, filename: str) -> Dict[str, Any]:
        cfg_path = os.path.join(os.path.dirname(__file__), "config", filename)
        if os.path.exists(cfg_path):
            with open(cfg_path, "r", encoding="utf-8") as f:
                return json.load(f)
        return {}

    def initialize_population(self, count: int = 100, seed: Optional[int] = None) -> None:
        """Spawns the founding population."""
        self.population.clear()
        self._pending_explosions.clear()
        self._pending_births.clear()

        founders = self.pop_manager.spawn_initial_population(count=count, seed=seed)
        self.population.add_all(founders)
        self._pending_births.extend([f.to_summary_dict(0.0) for f in founders])
        self._update_metrics()

    def step(self) -> SimulationFrame:
        """Executes one simulation tick."""
        t_start = time.perf_counter()
        dt = self.clock.advance()
        if dt == 0.0:  # Paused
            return self.get_current_frame()

        sim_time = self.clock.sim_time

        # 1. Update environment (active events)
        self.environment.step(dt)

        # 2. Populate 3D spatial grid with all active flies
        self.spatial_grid.clear()
        all_active = self.population.all()
        for fly in all_active:
            self.spatial_grid.insert(fly.id, fly.controller.physics.position)

        # 3. Physics & flight step for all active flies with spatial interaction
        explosions_this_step: List[Dict[str, Any]] = []
        bounds = self.environment.bounds
        obstacles = self.environment.obstacles
        food_sources = self.environment.food_sources

        for fly in all_active:
            wind = self.environment.get_wind_at(fly.controller.physics.position, sim_time)
            terminal_event = fly.step(
                dt=dt,
                timestamp=sim_time,
                config=self.sim_config,
                wind_vector=wind,
                obstacles=obstacles,
                food_sources=food_sources,
                bounds=bounds,
                spatial_grid=self.spatial_grid
            )
            if terminal_event:
                explosions_this_step.append(terminal_event)

        # 4. Lifecycle & reproduction
        new_born = self.lifecycle.process_step(
            dt=dt,
            timestamp=sim_time,
            config=self.sim_config,
            terminal_events_buffer=explosions_this_step
        )

        births_this_step = [f.to_summary_dict(sim_time) for f in new_born]

        # Generate discrete simulation events
        step_events: List[Dict[str, Any]] = []

        # Terminal explosion events
        for ex in explosions_this_step:
            ev = {
                "id": ex.get("id", f"explosion_{self.clock.tick_count}_{ex['fly_id']}"),
                "type": "EXPLOSION",
                "timestamp": round(sim_time, 2),
                "fly_id": ex["fly_id"],
                "generation": ex["generation"],
                "position": ex.get("final_position", [0, 0, 0]),
                "velocity": ex.get("final_velocity", [0, 0, 0]),
                "title": f"Terminal Explosion: {ex['fly_id']}",
                "description": f"Exploded from {ex['cause']} at [{ex['final_position'][0]}, {ex['final_position'][1]}, {ex['final_position'][2]}] (G{ex['generation']})"
            }
            step_events.append(ev)

        # Birth and mutation events
        for child in new_born:
            ev = {
                "id": f"birth_{self.clock.tick_count}_{child.id}",
                "type": "BIRTH",
                "timestamp": round(sim_time, 2),
                "fly_id": child.id,
                "generation": child.generation,
                "title": f"Offspring Born: {child.id}",
                "description": f"Parents: {child.parent_a_id} + {child.parent_b_id} (G{child.generation})"
            }
            step_events.append(ev)

            if child.genome.is_random_genome:
                step_events.append({
                    "id": f"rand_{self.clock.tick_count}_{child.id}",
                    "type": "MUTATION",
                    "timestamp": round(sim_time, 2),
                    "fly_id": child.id,
                    "generation": child.generation,
                    "title": f"0.1% Random Genome Reset: {child.id}",
                    "description": "De novo randomized genome generated"
                })
            elif child.genome.mutations:
                step_events.append({
                    "id": f"mut_{self.clock.tick_count}_{child.id}",
                    "type": "MUTATION",
                    "timestamp": round(sim_time, 2),
                    "fly_id": child.id,
                    "generation": child.generation,
                    "title": f"Micro-Mutation: {child.id}",
                    "description": f"{len(child.genome.mutations)} allele(s) mutated during crossover"
                })

        if step_events:
            self.events_log.extend(step_events)
            if len(self.events_log) > 200:
                self.events_log = self.events_log[-200:]

        # 4. Update metrics periodically or when events occur
        if self.clock.tick_count % 5 == 0 or explosions_this_step or births_this_step:
            self._update_metrics()

        # 5. Record step profiling metrics
        step_duration_ms = (time.perf_counter() - t_start) * 1000.0
        self.latest_metrics["step_duration_ms"] = round(step_duration_ms, 2)
        self.latest_metrics["active_flies_count"] = len(self.population)

        # 6. Build frame
        frame = SimulationFrame(
            tick=self.clock.tick_count,
            time=sim_time,
            is_paused=self.clock.is_paused,
            speed_multiplier=self.clock.speed_multiplier,
            population_size=len(self.population),
            active_flies=[f.to_summary_dict(sim_time) for f in self.population.all()],
            terminal_explosions=explosions_this_step,
            new_births=births_this_step,
            metrics=self.latest_metrics,
            environment=self.environment.to_dict(),
            events=step_events
        )

        # Accumulate for REST queries if needed
        self._pending_explosions.extend(explosions_this_step)
        if len(self._pending_explosions) > 100:
            self._pending_explosions = self._pending_explosions[-100:]

        return frame

    def _update_metrics(self) -> None:
        active = self.population.all()
        gen_info = self.pop_manager.gen_tracker.update(active)
        self.latest_metrics = compute_population_metrics(
            active_flies=active,
            dead_history=self.pop_manager.dead_history,
            current_time=self.clock.sim_time,
            current_generation=self.pop_manager.gen_tracker.highest_generation
        )
        self.latest_metrics["generation_distribution"] = gen_info.get("generation_distribution", {})

    def get_current_frame(self) -> SimulationFrame:
        """Returns the current state without advancing time."""
        sim_time = self.clock.sim_time
        return SimulationFrame(
            tick=self.clock.tick_count,
            time=sim_time,
            is_paused=self.clock.is_paused,
            speed_multiplier=self.clock.speed_multiplier,
            population_size=len(self.population),
            active_flies=[f.to_summary_dict(sim_time) for f in self.population.all()],
            terminal_explosions=[],
            new_births=[],
            metrics=self.latest_metrics,
            environment=self.environment.to_dict(),
            events=[]
        )

    def get_fly_details(self, fly_id: str) -> Optional[Dict[str, Any]]:
        fly = self.population.get(fly_id)
        if fly:
            return fly.to_detailed_dict(self.clock.sim_time)

        # Check dead history
        for d in self.pop_manager.dead_history:
            if d.get("fly_id") == fly_id:
                return d
        return None

    def pause(self) -> None:
        self.clock.pause()

    def resume(self) -> None:
        self.clock.resume()

    def set_speed(self, multiplier: float) -> None:
        self.clock.set_speed(multiplier)

    def reset(self) -> None:
        self.clock.reset()
        self.pop_manager.gen_tracker.highest_generation = 1
        self.pop_manager.dead_history.clear()
        self.events_log.clear()
        self.initialize_population(
            count=self.sim_config.get("initial_population", 100),
            seed=self.sim_config.get("random_seed", 42)
        )
