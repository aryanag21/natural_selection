"""Unit tests for Population management and founding spawns.
"""
import pytest
from simulation.evolution.genealogy import GenealogyGraph
from simulation.evolution.population_manager import PopulationManager

def test_initial_population_spawning():
    genealogy = GenealogyGraph()
    config = {
        "initial_population": 100,
        "maximum_population": 300,
        "initial_generation": 1,
        "maturity_age": 5.0,
        "reproduction_cooldown": 8.0
    }
    manager = PopulationManager(config, genealogy)
    flies = manager.spawn_initial_population(count=100, seed=42)

    assert len(flies) == 100
    for f in flies:
        assert f.generation == 1
        assert f.is_alive is True
        assert f.id in genealogy.records
