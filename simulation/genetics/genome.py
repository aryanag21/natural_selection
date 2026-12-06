"""Genome Representation for Simulated Flies.
"""
import uuid
import random
from typing import Dict, Optional, List, Any
from simulation.genetics.gene_catalogue import GENE_CATALOGUE, ALL_GENES

class Genome:
    """Represents a fly's genetic sequence."""

    def __init__(
        self,
        genes: Optional[Dict[str, float]] = None,
        genome_id: Optional[str] = None,
        parent_a_id: Optional[str] = None,
        parent_b_id: Optional[str] = None,
        generation: int = 1,
        allele_sources: Optional[Dict[str, str]] = None,
        mutations: Optional[List[Dict[str, Any]]] = None,
        is_random_genome: bool = False
    ):
        self.id = genome_id or str(uuid.uuid4())[:8]
        self.parent_a_id = parent_a_id
        self.parent_b_id = parent_b_id
        self.generation = generation
        self.is_random_genome = is_random_genome
        self.mutations: List[Dict[str, Any]] = mutations or []
        self.allele_sources: Dict[str, str] = allele_sources or {g: "INITIAL" for g in ALL_GENES}

        # Initialize genes
        self.genes: Dict[str, float] = {}
        if genes:
            for g in ALL_GENES:
                val = genes.get(g, GENE_CATALOGUE[g].default_val)
                self.genes[g] = max(0.0, min(1.0, float(val)))
        else:
            for g in ALL_GENES:
                self.genes[g] = GENE_CATALOGUE[g].default_val

    @classmethod
    def random(cls, generation: int = 1, seed: Optional[int] = None) -> "Genome":
        """Generate a completely randomized genome."""
        rng = random.Random(seed) if seed is not None else random
        genes = {
            g: round(rng.uniform(0.1, 0.9), 4)
            for g in ALL_GENES
        }
        return cls(
            genes=genes,
            generation=generation,
            allele_sources={g: "RANDOM" for g in ALL_GENES},
            is_random_genome=True
        )

    def get(self, gene_name: str, default: float = 0.5) -> float:
        """Retrieve a normalized gene value."""
        return self.genes.get(gene_name, default)

    def set(self, gene_name: str, value: float) -> None:
        """Set a gene value, clamping to [0.0, 1.0]."""
        if gene_name in GENE_CATALOGUE:
            self.genes[gene_name] = max(0.0, min(1.0, float(value)))

    def to_dict(self) -> Dict[str, Any]:
        """Serialize genome to a dictionary."""
        return {
            "id": self.id,
            "genes": self.genes,
            "parent_a_id": self.parent_a_id,
            "parent_b_id": self.parent_b_id,
            "generation": self.generation,
            "allele_sources": self.allele_sources,
            "mutations": self.mutations,
            "is_random_genome": self.is_random_genome
        }

    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> "Genome":
        """Reconstruct genome from a dictionary."""
        return cls(
            genes=data.get("genes", {}),
            genome_id=data.get("id"),
            parent_a_id=data.get("parent_a_id"),
            parent_b_id=data.get("parent_b_id"),
            generation=data.get("generation", 1),
            allele_sources=data.get("allele_sources"),
            mutations=data.get("mutations", []),
            is_random_genome=data.get("is_random_genome", False)
        )

    def __repr__(self) -> str:
        return f"<Genome id={self.id} gen={self.generation} rand={self.is_random_genome}>"
