"""3D Spatial Hash Grid for O(N) Neighbour & Density Queries.
"""
import math
from typing import List, Dict, Any, Tuple, Optional
import numpy as np

class SpatialGrid:
    """Partitions 3D space into uniform grid cells for fast proximity queries."""

    def __init__(self, cell_size: float = 8.0):
        self.cell_size = float(cell_size)
        self.inv_cell_size = 1.0 / self.cell_size
        self.cells: Dict[Tuple[int, int, int], List[Any]] = {}

    def clear(self) -> None:
        self.cells.clear()

    def _hash_coord(self, x: float, y: float, z: float) -> Tuple[int, int, int]:
        return (
            int(math.floor(x * self.inv_cell_size)),
            int(math.floor(y * self.inv_cell_size)),
            int(math.floor(z * self.inv_cell_size))
        )

    def insert(self, item: Any, position: np.ndarray) -> None:
        cell_key = self._hash_coord(float(position[0]), float(position[1]), float(position[2]))
        if cell_key not in self.cells:
            self.cells[cell_key] = []
        self.cells[cell_key].append((item, position))

    def query_radius(
        self,
        position: np.ndarray,
        radius: float,
        exclude_item: Optional[Any] = None
    ) -> List[Tuple[Any, np.ndarray, float]]:
        """Returns list of (item, item_position, distance) within radius."""
        px, py, pz = float(position[0]), float(position[1]), float(position[2])
        r2 = radius * radius

        min_cell = self._hash_coord(px - radius, py - radius, pz - radius)
        max_cell = self._hash_coord(px + radius, py + radius, pz + radius)

        results: List[Tuple[Any, np.ndarray, float]] = []

        for cx in range(min_cell[0], max_cell[0] + 1):
            for cy in range(min_cell[1], max_cell[1] + 1):
                for cz in range(min_cell[2], max_cell[2] + 1):
                    cell = self.cells.get((cx, cy, cz))
                    if not cell:
                        continue
                    for item, item_pos in cell:
                        if exclude_item is not None and item is exclude_item:
                            continue
                        dx = float(item_pos[0]) - px
                        dy = float(item_pos[1]) - py
                        dz = float(item_pos[2]) - pz
                        dist_sq = dx * dx + dy * dy + dz * dz
                        if dist_sq <= r2:
                            results.append((item, item_pos, math.sqrt(dist_sq)))

        return results

    def get_local_density(self, position: np.ndarray, radius: float) -> int:
        """Counts items within radius in O(1) local cells."""
        return len(self.query_radius(position, radius))
