"""Population Container and Query Interface.
"""
from typing import Dict, List, Optional
from simulation.fly.fly import Fly

class Population:
    """Manages active fly entities."""

    def __init__(self):
        self._flies: Dict[str, Fly] = {}

    def __len__(self) -> int:
        return len(self._flies)

    def add(self, fly: Fly) -> None:
        self._flies[fly.id] = fly

    def add_all(self, flies: List[Fly]) -> None:
        for f in flies:
            self.add(f)

    def remove(self, fly_id: str) -> Optional[Fly]:
        return self._flies.pop(fly_id, None)

    def get(self, fly_id: str) -> Optional[Fly]:
        return self._flies.get(fly_id)

    def all(self) -> List[Fly]:
        return list(self._flies.values())

    def clear(self) -> None:
        self._flies.clear()
