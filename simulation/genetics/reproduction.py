"""Reproduction Pipeline: Coordinates Crossover, Mutation, and Offspring Creation.
"""
import random
from typing import Optional, Dict, Any
from simulation.genetics.genome import Genome
from simulation.genetics.inheritance import perform_crossover
from simulation.genetics.mutation import apply_mutations

def reproduce(
    parent_a_genome: Genome,
    parent_b_genome: Genome,
    parent_a_id: Optional[str] = None,
    parent_b_id: Optional[str] = None,
    config: Optional[Dict[str, Any]] = None,
    rng: Optional[random.Random] = None
) -> Genome:
    """Produces an offspring genome from two parent genomes."""
    cfg = config or {}
    strategy = cfg.get("crossover_strategy", "uniform")
    blended_ratio = cfg.get("blended_inheritance_ratio", 0.0)
    per_gene_prob = cfg.get("per_gene_mutation_probability", 0.01)
    mutation_mag = cfg.get("mutation_magnitude", 0.05)
    full_random_prob = cfg.get("full_random_genome_probability", 0.001)

    child_gen = max(parent_a_genome.generation, parent_b_genome.generation) + 1

    # 1. Crossover
    crossover_genes, allele_sources = perform_crossover(
        parent_a=parent_a_genome,
        parent_b=parent_b_genome,
        strategy=strategy,
        blended_ratio=blended_ratio,
        rng=rng
    )

    # 2. Mutation & Random Genome Check
    final_genes, mutation_records, final_sources, is_random = apply_mutations(
        genes=crossover_genes,
        allele_sources=allele_sources,
        per_gene_prob=per_gene_prob,
        mutation_magnitude=mutation_mag,
        full_random_prob=full_random_prob,
        rng=rng
    )

    p_a_id = parent_a_id if parent_a_id is not None else parent_a_genome.id
    p_b_id = parent_b_id if parent_b_id is not None else parent_b_genome.id

    return Genome(
        genes=final_genes,
        parent_a_id=p_a_id,
        parent_b_id=p_b_id,
        generation=child_gen,
        allele_sources=final_sources,
        mutations=mutation_records,
        is_random_genome=is_random
    )
