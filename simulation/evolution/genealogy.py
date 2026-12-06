"""Genealogy Tracker and Lineage Graph.
"""
from dataclasses import dataclass, field
from typing import Dict, List, Optional, Any, Set
from simulation.fly.fly import Fly

@dataclass
class GenealogyRecord:
    fly_id: str
    parent_a_id: Optional[str]
    parent_b_id: Optional[str]
    generation: int
    birth_time: float
    death_time: Optional[float] = None
    offspring_ids: List[str] = field(default_factory=list)
    genome_summary: Dict[str, float] = field(default_factory=dict)
    is_random_genome: bool = False
    mutation_count: int = 0

    def to_dict(self) -> Dict[str, Any]:
        return {
            "fly_id": self.fly_id,
            "parent_a_id": self.parent_a_id,
            "parent_b_id": self.parent_b_id,
            "generation": self.generation,
            "birth_time": round(self.birth_time, 2),
            "death_time": round(self.death_time, 2) if self.death_time is not None else None,
            "offspring_ids": self.offspring_ids,
            "genome_summary": self.genome_summary,
            "is_random_genome": self.is_random_genome,
            "mutation_count": self.mutation_count
        }

class GenealogyGraph:
    """Stores and queries cross-generational ancestry."""

    def __init__(self):
        self.records: Dict[str, GenealogyRecord] = {}

    def register_fly(self, fly: Fly) -> GenealogyRecord:
        """Register a new fly into the genealogy graph."""
        rec = GenealogyRecord(
            fly_id=fly.id,
            parent_a_id=fly.parent_a_id,
            parent_b_id=fly.parent_b_id,
            generation=fly.generation,
            birth_time=fly.birth_time,
            death_time=fly.death_time,
            genome_summary={k: round(v, 3) for k, v in fly.genome.genes.items()},
            is_random_genome=fly.genome.is_random_genome,
            mutation_count=len(fly.genome.mutations)
        )
        self.records[fly.id] = rec

        # Link child to parents
        if fly.parent_a_id and fly.parent_a_id in self.records:
            self.records[fly.parent_a_id].offspring_ids.append(fly.id)
        if fly.parent_b_id and fly.parent_b_id in self.records:
            self.records[fly.parent_b_id].offspring_ids.append(fly.id)

        return rec

    def record_death(self, fly_id: str, death_time: float) -> None:
        if fly_id in self.records:
            self.records[fly_id].death_time = death_time

    def get_ancestors(self, fly_id: str, max_depth: int = 5) -> List[Dict[str, Any]]:
        """Traverse backwards to collect direct ancestor tree."""
        if fly_id not in self.records:
            return []

        visited: Set[str] = set()
        queue = [(fly_id, 0)]
        results = []

        while queue:
            curr_id, depth = queue.pop(0)
            if curr_id in visited or depth > max_depth:
                continue
            visited.add(curr_id)

            rec = self.records.get(curr_id)
            if rec:
                results.append({"depth": depth, "record": rec.to_dict()})
                if rec.parent_a_id and rec.parent_a_id in self.records:
                    queue.append((rec.parent_a_id, depth + 1))
                if rec.parent_b_id and rec.parent_b_id in self.records:
                    queue.append((rec.parent_b_id, depth + 1))

        return results

    def get_descendants(self, fly_id: str, max_depth: int = 5) -> List[Dict[str, Any]]:
        """Traverse forwards to collect direct descendants."""
        if fly_id not in self.records:
            return []

        visited: Set[str] = set()
        queue = [(fly_id, 0)]
        results = []

        while queue:
            curr_id, depth = queue.pop(0)
            if curr_id in visited or depth > max_depth:
                continue
            visited.add(curr_id)

            rec = self.records.get(curr_id)
            if rec:
                results.append({"depth": depth, "record": rec.to_dict()})
                for child_id in rec.offspring_ids:
                    if child_id in self.records:
                        queue.append((child_id, depth + 1))

        return results

    def get_family_tree(self, fly_id: str) -> Dict[str, Any]:
        """Returns comprehensive family node for UI genealogy explorer."""
        rec = self.records.get(fly_id)
        if not rec:
            return {}

        return {
            "focus": rec.to_dict(),
            "ancestors": self.get_ancestors(fly_id, max_depth=3),
            "descendants": self.get_descendants(fly_id, max_depth=3)
        }
