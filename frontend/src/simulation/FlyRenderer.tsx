import * as THREE from 'three';
import { FlyModel } from './FlyModel';
import { FlySummary, TerminalExplosion } from '../hooks/useSimulation';
import { ColorMode } from '../components/SimulationControls';

export type VisualQuality = 'low' | 'medium' | 'high';

interface ExplosionParticle {
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  color: THREE.Color;
  life: number;
  maxLife: number;
  size: number;
}

interface ExplosionFlash {
  mesh: THREE.Mesh;
  life: number;
  maxLife: number;
}

export class FlyRenderer {
  public group: THREE.Group;
  private flyModels: Map<string, FlyModel> = new Map();
  private particleSystem: THREE.Points;
  private particles: ExplosionParticle[] = [];
  private flashes: ExplosionFlash[] = [];
  private processedExplosionIds: Set<string> = new Set();

  // Shared geometry for central flash
  private flashGeo: THREE.SphereGeometry;
  private flashMat: THREE.MeshBasicMaterial;

  constructor() {
    this.group = new THREE.Group();

    // Particle system for terminal explosions
    const maxParticles = 1200;
    const pGeo = new THREE.BufferGeometry();
    const pPositions = new Float32Array(maxParticles * 3);
    const pColors = new Float32Array(maxParticles * 3);

    pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(pColors, 3));

    const pMat = new THREE.PointsMaterial({
      size: 1.4,
      vertexColors: true,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending
    });

    this.particleSystem = new THREE.Points(pGeo, pMat);
    this.group.add(this.particleSystem);

    this.flashGeo = new THREE.SphereGeometry(1.0, 10, 10);
    this.flashMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending
    });
  }

  public update(
    activeFlies: FlySummary[],
    terminalExplosions: TerminalExplosion[],
    selectedFlyId: string | null,
    colorMode: ColorMode,
    dt: number,
    quality: VisualQuality = 'high'
  ): void {
    const activeIds = new Set<string>();

    // 1. Update or create FlyModels
    activeFlies.forEach((fly) => {
      activeIds.add(fly.id);
      let model = this.flyModels.get(fly.id);
      if (!model) {
        model = new FlyModel(fly.id);
        this.flyModels.set(fly.id, model);
        this.group.add(model.mesh);
      }

      const colorHex = this.computeColor(fly, colorMode);
      model.update(
        fly.position,
        fly.velocity,
        fly.speed,
        colorHex,
        fly.id === selectedFlyId,
        dt
      );
    });

    // 2. Remove dead fly meshes immediately
    for (const [id, model] of this.flyModels.entries()) {
      if (!activeIds.has(id)) {
        this.group.remove(model.mesh);
        model.dispose();
        this.flyModels.delete(id);
      }
    }

    // 3. Process backend terminal explosion events (idempotent tracking)
    terminalExplosions.forEach((exp) => {
      const expId = exp.id || `${exp.fly_id}_${exp.timestamp}`;
      if (!this.processedExplosionIds.has(expId)) {
        this.processedExplosionIds.add(expId);
        // Keep set bounded to avoid memory growth
        if (this.processedExplosionIds.size > 250) {
          const firstKey = this.processedExplosionIds.values().next().value;
          if (firstKey) this.processedExplosionIds.delete(firstKey);
        }

        const pos = exp.final_position || [0, 0, 0];
        const vel = exp.final_velocity || [0, 0, 0];
        this.spawnExplosion(pos, vel, quality);
      }
    });

    // 4. Update particle system and flash animations
    this.updateParticles(dt);
    this.updateFlashes(dt);
  }

  private computeColor(fly: FlySummary, mode: ColorMode): number {
    if (!fly.is_alive) return 0x6b7280; // Deceased

    if (mode === 'fear') {
      if (fly.fear > 70 || fly.urgency > 70) return 0xef4444; // Red (Extreme instability / Panic)
      if (fly.fear > 45 || fly.urgency > 45) return 0xf97316; // Orange (Panic)
      if (fly.fear > 20 || fly.urgency > 20) return 0xeab308; // Yellow (Elevated urgency)
      return 0x10b981; // Green (Calm)
    }

    if (mode === 'energy') {
      const e = fly.energy / 100.0;
      if (e > 0.6) return 0x10b981;
      if (e > 0.3) return 0xeab308;
      return 0xef4444;
    }

    if (mode === 'fatigue') {
      const f = fly.fatigue / 100.0;
      if (f > 0.7) return 0xef4444;
      if (f > 0.4) return 0xf97316;
      return 0x10b981;
    }

    return 0x35c8c0; // Cyan default
  }

  private spawnExplosion(pos: [number, number, number], vel: [number, number, number], quality: VisualQuality): void {
    const particleCount = quality === 'low' ? 14 : (quality === 'medium' ? 24 : 36);

    const colors = [
      new THREE.Color(0xffffff), // Pure white center
      new THREE.Color(0xfacc15), // Hot bright yellow
      new THREE.Color(0xf97316), // Fiery amber/orange
      new THREE.Color(0xef4444)  // Dark crimson edge
    ];

    // Outward particle burst
    for (let i = 0; i < particleCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);
      const speed = 2.5 + Math.random() * 6.5;

      const pVel = new THREE.Vector3(
        Math.sin(phi) * Math.cos(theta) * speed + vel[0] * 0.3,
        Math.cos(phi) * speed + 1.2,
        Math.sin(phi) * Math.sin(theta) * speed + vel[2] * 0.3
      );

      this.particles.push({
        position: new THREE.Vector3(pos[0], pos[1], pos[2]),
        velocity: pVel,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 0.0,
        maxLife: 0.7 + Math.random() * 0.6,
        size: 1.0 + Math.random() * 0.8
      });
    }

    // Spawn central flash if not low quality
    if (quality !== 'low') {
      const flashMesh = new THREE.Mesh(this.flashGeo, this.flashMat.clone());
      flashMesh.position.set(pos[0], pos[1], pos[2]);
      flashMesh.scale.set(0.3, 0.3, 0.3);
      this.group.add(flashMesh);
      this.flashes.push({
        mesh: flashMesh,
        life: 0.0,
        maxLife: 0.22
      });
    }
  }

  private updateFlashes(dt: number): void {
    const remaining: ExplosionFlash[] = [];
    for (let i = 0; i < this.flashes.length; i++) {
      const f = this.flashes[i];
      f.life += dt;
      if (f.life < f.maxLife) {
        const progress = f.life / f.maxLife;
        // Expand rapidly
        const scale = 0.3 + progress * 2.8;
        f.mesh.scale.set(scale, scale, scale);
        // Fade out
        (f.mesh.material as THREE.MeshBasicMaterial).opacity = (1.0 - progress) * 0.85;
        remaining.push(f);
      } else {
        this.group.remove(f.mesh);
        (f.mesh.material as THREE.Material).dispose();
      }
    }
    this.flashes = remaining;
  }

  private updateParticles(dt: number): void {
    const posAttr = this.particleSystem.geometry.attributes.position as THREE.BufferAttribute;
    const colAttr = this.particleSystem.geometry.attributes.color as THREE.BufferAttribute;
    const positions = posAttr.array as Float32Array;
    const colors = colAttr.array as Float32Array;

    const remaining: ExplosionParticle[] = [];

    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life < p.maxLife) {
        // Integrate position, gravity, and aerodynamic drag
        p.position.addScaledVector(p.velocity, dt);
        p.velocity.y -= 5.0 * dt; // Gravity
        p.velocity.multiplyScalar(0.96); // Drag damping
        remaining.push(p);

        // Update GPU buffer
        const idx = (remaining.length - 1) * 3;
        if (idx + 2 < positions.length) {
          positions[idx] = p.position.x;
          positions[idx + 1] = p.position.y;
          positions[idx + 2] = p.position.z;

          const fade = Math.max(0.0, 1.0 - p.life / p.maxLife);
          colors[idx] = p.color.r * fade;
          colors[idx + 1] = p.color.g * fade;
          colors[idx + 2] = p.color.b * fade;
        }
      }
    }

    // Zero out unused slots
    const startIdx = remaining.length * 3;
    const endIdx = Math.min(positions.length, (this.particles.length + 20) * 3);
    for (let j = startIdx; j < endIdx; j++) {
      positions[j] = 0;
      colors[j] = 0;
    }

    this.particles = remaining;
    posAttr.needsUpdate = true;
    colAttr.needsUpdate = true;
  }

  public dispose(): void {
    this.flyModels.forEach((m) => {
      this.group.remove(m.mesh);
      m.dispose();
    });
    this.flyModels.clear();
    this.flashes.forEach((f) => {
      this.group.remove(f.mesh);
      (f.mesh.material as THREE.Material).dispose();
    });
    this.flashes = [];
  }
}
