"""Unit tests for Natural Selection, Inbreeding Penalties, and Reproduction.
"""
import pytest
import random
from simulation.fly.fly import Fly
from simulation.genetics.reproduction import reproduce
from simulation.evolution.genealogy import GenealogyGraph
from simulation.evolution.population_manager import PopulationManager
from simulation.evolution.selection import calculate_inbreeding_penalty, select_parent_pair
from simulation.evolution.statistics import compute_population_metrics

def test_inbreeding_penalty_calculation():
    fly_a = Fly(fly_id="fly_a")
    fly_b = Fly(fly_id="fly_b")

    # Unrelated
    assert calculate_inbreeding_penalty(fly_a, fly_b) == 0.0

    # Self
    assert calculate_inbreeding_penalty(fly_a, fly_a) == 1.0

    # Parent-child
    child = Fly(fly_id="child")
    child.genome.parent_a_id = "fly_a"
    assert calculate_inbreeding_penalty(fly_a, child) == 0.75

def test_reproduction_cycle():
    genealogy = GenealogyGraph()
    config = {
        "maximum_population": 300,
        "maturity_age": 1.0,
        "reproduction_cooldown": 5.0,
        "inbreeding_penalty_factor": 0.35,
        "crossover_strategy": "uniform",
        "per_gene_mutation_probability": 0.01,
        "mutation_magnitude": 0.05,
        "full_random_genome_probability": 0.001
    }
    manager = PopulationManager(config, genealogy)
    founders = manager.spawn_initial_population(count=10, seed=42)

    # Mature the flies
    for f in founders:
        f.birth_time = 0.0
        assert f.is_eligible_to_reproduce(current_time=10.0, maturity_age=1.0)

    # Simulate reproduction with time = 10.0 using deterministic RNG
    rng = random.Random(42)
    offspring = []
    for _ in range(25):
        born = manager.process_reproduction(founders + offspring, current_time=10.0, rng=rng)
        offspring.extend(born)
        if offspring:
            break

    assert len(offspring) > 0
    child = offspring[0]
    assert child.generation == 2
    assert child.parent_a_id is not None
    assert child.parent_b_id is not None
    assert child.id in genealogy.records
    # Verify offspring are linked back to parents in genealogy records
    assert child.parent_a_id in genealogy.records
    assert child.parent_b_id in genealogy.records
    assert child.id in genealogy.records[child.parent_a_id].offspring_ids
    assert child.id in genealogy.records[child.parent_b_id].offspring_ids

def test_generation_tracker_advancement():
    genealogy = GenealogyGraph()
    config = {
        "maximum_population": 300,
        "maturity_age": 1.0,
        "reproduction_cooldown": 2.0,
        "inbreeding_penalty_factor": 0.35,
    }
    manager = PopulationManager(config, genealogy)
    founders = manager.spawn_initial_population(count=10, seed=42)
    assert manager.gen_tracker.highest_generation == 1

    # Simulate G2 birth
    child_genome = reproduce(
        parent_a_genome=founders[0].genome,
        parent_b_genome=founders[1].genome,
        parent_a_id=founders[0].id,
        parent_b_id=founders[1].id
    )
    g2_fly = Fly(genome=child_genome, generation=child_genome.generation)
    assert g2_fly.generation == 2

    # Update tracker
    info = manager.gen_tracker.update(founders + [g2_fly])
    assert manager.gen_tracker.highest_generation == 2
    assert info["highest_generation"] == 2
    assert "2" in info["generation_distribution"]

def test_population_diversity_metrics():
    flies = [Fly(fly_id=f"fly_{i}") for i in range(20)]
    metrics = compute_population_metrics(flies, [], current_time=5.0, current_generation=1)

    assert metrics["population_size"] == 20
    assert "trait_means" in metrics
    assert "genetic_diversity" in metrics
    assert metrics["genetic_diversity"] >= 0.0
