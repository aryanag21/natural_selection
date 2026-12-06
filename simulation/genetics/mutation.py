"""Mutation Mechanics for Natural Selection.
"""
import random
from typing import Dict, List, Tuple, Any, Optional
from simulation.genetics.gene_catalogue import ALL_GENES, GENE_CATALOGUE

def apply_mutations(
    genes: Dict[str, float],
    allele_sources: Dict[str, str],
    per_gene_prob: float = 0.01,
    mutation_magnitude: float = 0.05,
    full_random_prob: float = 0.001,
    rng: Optional[random.Random] = None
) -> Tuple[Dict[str, float], List[Dict[str, Any]], Dict[str, str], bool]:
    """Applies full-genome randomization check and micro-mutations.

    Returns:
        (mutated_genes, mutation_records, updated_allele_sources, is_random_genome)
    """
    r = rng if rng is not None else random
    mutation_records: List[Dict[str, Any]] = []
    mutated_genes = dict(genes)
    sources = dict(allele_sources)

    # 1. Full-Genome Randomisation Event (0.1% by default)
    if r.random() < full_random_prob:
        for gene in ALL_GENES:
            old_val = mutated_genes.get(gene, 0.5)
            new_val = round(r.uniform(0.05, 0.95), 4)
            mutated_genes[gene] = new_val
            sources[gene] = "FULL_RANDOM"
            mutation_records.append({
                "gene": gene,
                "type": "FULL_RANDOM_RESET",
                "old_value": old_val,
                "new_value": new_val,
                "delta": round(new_val - old_val, 4)
            })
        return mutated_genes, mutation_records, sources, True

    # 2. Per-Gene Micro-Mutations (1.0% by default, magnitude ~ ±0.05)
    for gene in ALL_GENES:
        if r.random() < per_gene_prob:
            old_val = mutated_genes.get(gene, 0.5)
            # Sample perturbation from normal distribution
            delta = r.gauss(0.0, mutation_magnitude)
            new_val = max(0.0, min(1.0, old_val + delta))
            new_val = round(new_val, 4)

            mutated_genes[gene] = new_val
            mutation_records.append({
                "gene": gene,
                "type": "MICRO_MUTATION",
                "old_value": old_val,
                "new_value": new_val,
                "delta": round(new_val - old_val, 4)
            })

    return mutated_genes, mutation_records, sources, False
