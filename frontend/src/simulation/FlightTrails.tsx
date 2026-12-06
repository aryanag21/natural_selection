import * as THREE from 'three';
import { VisualQuality } from './FlyRenderer';

export class FlightTrails {
  public group: THREE.Group;
  private trails: Map<string, { line: THREE.Line; points: THREE.Vector3[] }> = new Map();
  private maxPoints = 20;

  constructor() {
    this.group = new THREE.Group();
  }

  public update(
    flyPositions: { id: string; pos: [number, number, number]; isSelected: boolean }[],
    enabled: boolean,
    quality: VisualQuality = 'high'
  ): void {
    if (!enabled || quality === 'low') {
      this.clear();
      return;
    }

    // In medium quality: only render trail for selected fly
    // In high quality: render trail for selected fly + up to 12 active flies
    const maxActiveTrails = quality === 'medium' ? 1 : 12;
    const targetFlies = flyPositions
      .filter((f) => f.isSelected || maxActiveTrails > 1)
      .slice(0, maxActiveTrails + (flyPositions.some(f => f.isSelected) ? 1 : 0));

    const currentIds = new Set<string>();

    targetFlies.forEach(({ id, pos, isSelected }) => {
      currentIds.add(id);
      let entry = this.trails.get(id);

      if (!entry) {
        const geo = new THREE.BufferGeometry();
        const mat = new THREE.LineBasicMaterial({
          color: isSelected ? 0x35c8c0 : 0x8b7cff,
          transparent: true,
          opacity: isSelected ? 0.85 : 0.25,
          linewidth: 1
        });
        const line = new THREE.Line(geo, mat);
        this.group.add(line);
        entry = { line, points: [] };
        this.trails.set(id, entry);
      }

      // Append point
      const p = new THREE.Vector3(pos[0], pos[1], pos[2]);
      entry.points.push(p);
      const limit = isSelected ? this.maxPoints * 2 : this.maxPoints;
      if (entry.points.length > limit) {
        entry.points.shift();
      }

      entry.line.geometry.setFromPoints(entry.points);
      (entry.line.material as THREE.LineBasicMaterial).color.setHex(isSelected ? 0x35c8c0 : 0x8b7cff);
      (entry.line.material as THREE.LineBasicMaterial).opacity = isSelected ? 0.85 : 0.22;
    });

    // Cleanup unselected or inactive trails
    for (const [id, entry] of this.trails.entries()) {
      if (!currentIds.has(id)) {
        this.group.remove(entry.line);
        entry.line.geometry.dispose();
        (entry.line.material as THREE.Material).dispose();
        this.trails.delete(id);
      }
    }
  }

  public clear(): void {
    for (const entry of this.trails.values()) {
      this.group.remove(entry.line);
      entry.line.geometry.dispose();
      (entry.line.material as THREE.Material).dispose();
    }
    this.trails.clear();
  }
}
