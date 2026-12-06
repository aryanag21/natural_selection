"""Inheritance and Crossover Mechanics.
"""
import random
from typing import Dict, Tuple, Optional
from simulation.genetics.genome import Genome
from simulation.genetics.gene_catalogue import ALL_GENES

def perform_crossover(
    parent_a: Genome,
    parent_b: Genome,
    strategy: str = "uniform",
    blended_ratio: float = 0.0,
    rng: Optional[random.Random] = None
) -> Tuple[Dict[str, float], Dict[str, str]]:
    """Performs genetic crossover between two parent genomes.

    Returns:
        (child_genes, allele_sources)
        child_genes: Dict of gene_name -> float value
        allele_sources: Dict of gene_name -> 'PARENT_A' or 'PARENT_B' (or 'BLENDED')
    """
    r = rng if rng is not None else random
    child_genes: Dict[str, float] = {}
    allele_sources: Dict[str, str] = {}

    for gene in ALL_GENES:
        val_a = parent_a.get(gene)
        val_b = parent_b.get(gene)

        if strategy == "blended" or (blended_ratio > 0.0 and r.random() < blended_ratio):
            # Intermediate blended inheritance
            blend_weight = r.uniform(0.3, 0.7)
            blended_val = blend_weight * val_a + (1.0 - blend_weight) * val_b
            child_genes[gene] = round(max(0.0, min(1.0, blended_val)), 4)
            allele_sources[gene] = "BLENDED"
        else:
            # Default: Uniform per-gene crossover
            if r.random() < 0.5:
                child_genes[gene] = val_a
                allele_sources[gene] = "PARENT_A"
            else:
                child_genes[gene] = val_b
                allele_sources[gene] = "PARENT_B"

    return child_genes, allele_sources
