"""Unit tests for Genome and Gene Catalogue.
"""
import pytest
from simulation.genetics.genome import Genome
from simulation.genetics.gene_catalogue import GENE_CATALOGUE, ALL_GENES, PHYSICAL_GENES, BEHAVIOURAL_GENES

def test_gene_catalogue_integrity():
    assert len(ALL_GENES) == 13
    assert len(PHYSICAL_GENES) == 6
    assert len(BEHAVIOURAL_GENES) == 7
    for g, defn in GENE_CATALOGUE.items():
        assert defn.min_val == 0.0
        assert defn.max_val == 1.0
        assert 0.0 <= defn.default_val <= 1.0

def test_genome_creation_and_clamping():
    g = Genome({"wing_strength": 1.5, "body_mass": -0.2})
    assert g.get("wing_strength") == 1.0
    assert g.get("body_mass") == 0.0
    assert g.get("flight_stability") == 0.5  # default

def test_genome_random_generation():
    g = Genome.random(generation=2, seed=123)
    assert g.generation == 2
    assert g.is_random_genome is True
    for gene in ALL_GENES:
        val = g.get(gene)
        assert 0.0 <= val <= 1.0

def test_genome_serialization():
    g = Genome.random(generation=3, seed=42)
    d = g.to_dict()
    assert d["generation"] == 3
    assert d["is_random_genome"] is True
    reconstructed = Genome.from_dict(d)
    assert reconstructed.id == g.id
    assert reconstructed.generation == 3
    for gene in ALL_GENES:
        assert reconstructed.get(gene) == g.get(gene)
