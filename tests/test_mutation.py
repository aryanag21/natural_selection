"""Unit tests for Micro-Mutation and Full Random Genome Events.
"""
import pytest
import random
from simulation.genetics.mutation import apply_mutations
from simulation.genetics.gene_catalogue import ALL_GENES

def test_full_random_genome_event():
    initial_genes = {g: 0.5 for g in ALL_GENES}
    initial_sources = {g: "PARENT_A" for g in ALL_GENES}

    # Force random genome by passing full_random_prob = 1.0
    mut_genes, records, sources, is_random = apply_mutations(
        genes=initial_genes,
        allele_sources=initial_sources,
        per_gene_prob=0.01,
        mutation_magnitude=0.05,
        full_random_prob=1.0
    )

    assert is_random is True
    assert len(records) == 13
    for r in records:
        assert r["type"] == "FULL_RANDOM_RESET"
        assert r["old_value"] == 0.5

def test_micro_mutation_prob_and_clamping():
    initial_genes = {g: 0.98 for g in ALL_GENES}
    initial_sources = {g: "PARENT_A" for g in ALL_GENES}

    # Force 100% micro-mutation per gene
    mut_genes, records, sources, is_random = apply_mutations(
        genes=initial_genes,
        allele_sources=initial_sources,
        per_gene_prob=1.0,
        mutation_magnitude=0.1,
        full_random_prob=0.0
    )

    assert is_random is False
    assert len(records) == len(ALL_GENES)
    for g in ALL_GENES:
        assert 0.0 <= mut_genes[g] <= 1.0
        assert any(r["gene"] == g for r in records)
