"""Unit tests for Genetic Inheritance and Crossover.
"""
import pytest
from simulation.genetics.genome import Genome
from simulation.genetics.inheritance import perform_crossover
from simulation.genetics.gene_catalogue import ALL_GENES

def test_uniform_crossover():
    # Parent A: all 0.2
    # Parent B: all 0.8
    parent_a = Genome({g: 0.2 for g in ALL_GENES})
    parent_b = Genome({g: 0.8 for g in ALL_GENES})

    child_genes, sources = perform_crossover(parent_a, parent_b, strategy="uniform")

    assert len(child_genes) == len(ALL_GENES)
    assert len(sources) == len(ALL_GENES)

    has_a = False
    has_b = False
    for g in ALL_GENES:
        val = child_genes[g]
        src = sources[g]
        assert src in ("PARENT_A", "PARENT_B")
        if src == "PARENT_A":
            assert val == 0.2
            has_a = True
        else:
            assert val == 0.8
            has_b = True

    # Over 13 genes, probability of getting only A or only B is 2*(0.5^13) = 0.0002
    assert has_a and has_b

def test_blended_crossover():
    parent_a = Genome({g: 0.1 for g in ALL_GENES})
    parent_b = Genome({g: 0.9 for g in ALL_GENES})

    child_genes, sources = perform_crossover(parent_a, parent_b, strategy="blended")
    for g in ALL_GENES:
        assert sources[g] == "BLENDED"
        assert 0.1 <= child_genes[g] <= 0.9
