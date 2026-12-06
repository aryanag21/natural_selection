"""Integration tests for Simulation Engine.
"""
import pytest
from simulation.engine import SimulationEngine

def test_simulation_engine_initialization():
    engine = SimulationEngine()
    assert len(engine.population) == 100
    assert engine.clock.tick_count == 0
    assert engine.clock.is_paused is False

def test_simulation_engine_step():
    engine = SimulationEngine()
    frame = engine.step()

    assert frame.tick == 1
    assert frame.time > 0.0
    assert frame.population_size > 0
    assert len(frame.active_flies) > 0
    assert "genetic_diversity" in frame.metrics

def test_simulation_engine_pause_resume():
    engine = SimulationEngine()
    engine.pause()
    assert engine.clock.is_paused is True
    t0 = engine.clock.sim_time
    frame = engine.step()
    assert engine.clock.sim_time == t0  # Did not advance while paused

    engine.resume()
    assert engine.clock.is_paused is False
    engine.step()
    assert engine.clock.sim_time > t0

def test_fly_details_retrieval():
    engine = SimulationEngine()
    first_fly = engine.population.all()[0]
    details = engine.get_fly_details(first_fly.id)

    assert details is not None
    assert details["id"] == first_fly.id
    assert "brain_telemetry" in details
    assert "genome" in details
