import * as THREE from 'three';

export class EnvironmentRenderer {
  public group: THREE.Group;
  private foodMeshes: THREE.Mesh[] = [];

  constructor() {
    this.group = new THREE.Group();
  }

  public setup(environmentConfig: any): void {
    // Clear previous
    while (this.group.children.length > 0) {
      this.group.remove(this.group.children[0]);
    }
    this.foodMeshes = [];

    const bounds = environmentConfig?.bounds || {
      x_min: -50, x_max: 50,
      y_min: 0, y_max: 60,
      z_min: -50, z_max: 50
    };

    const width = bounds.x_max - bounds.x_min;
    const height = bounds.y_max - bounds.y_min;
    const depth = bounds.z_max - bounds.z_min;

    // 1. Arena Boundary Box (Wireframe)
    const boxGeo = new THREE.BoxGeometry(width, height, depth);
    const boxMat = new THREE.MeshBasicMaterial({
      color: 0x1e293b,
      wireframe: true,
      transparent: true,
      opacity: 0.35
    });
    const boundingBox = new THREE.Mesh(boxGeo, boxMat);
    boundingBox.position.set(
      (bounds.x_min + bounds.x_max) / 2,
      (bounds.y_min + bounds.y_max) / 2,
      (bounds.z_min + bounds.z_max) / 2
    );
    this.group.add(boundingBox);

    // 2. Floor Grid
    const gridHelper = new THREE.GridHelper(width, 20, 0x0ea5e9, 0x1e293b);
    gridHelper.position.set(0, bounds.y_min, 0);
    this.group.add(gridHelper);

    // 3. Obstacles
    const obstacles = environmentConfig?.obstacles || [];
    obstacles.forEach((obs: any) => {
      let geo: THREE.BufferGeometry;
      if (obs.type === 'cylinder') {
        geo = new THREE.CylinderGeometry(obs.radius || 3, obs.radius || 3, obs.height || 40, 16);
      } else if (obs.type === 'sphere') {
        geo = new THREE.SphereGeometry(obs.radius || 4, 16, 16);
      } else {
        const sz = obs.size || [6, 30, 6];
        geo = new THREE.BoxGeometry(sz[0], sz[1], sz[2]);
      }

      const mat = new THREE.MeshStandardMaterial({
        color: 0x334155,
        roughness: 0.6,
        metalness: 0.3,
        wireframe: false
      });
      const mesh = new THREE.Mesh(geo, mat);
      const pos = obs.position || [0, 20, 0];
      mesh.position.set(pos[0], pos[1], pos[2]);
      this.group.add(mesh);
    });

    // 4. Food Sources with glowing olfactory scent radius
    const foodSources = environmentConfig?.food_sources || [];
    foodSources.forEach((food: any) => {
      const pos = food.position || [0, 20, 0];
      const rad = food.radius || 4;
      const scentRad = food.scent_radius || 25;

      // Nutrient Core
      const coreGeo = new THREE.SphereGeometry(rad, 16, 16);
      const coreMat = new THREE.MeshStandardMaterial({
        color: 0x10b981,
        emissive: 0x059669,
        emissiveIntensity: 0.8,
        roughness: 0.2
      });
      const coreMesh = new THREE.Mesh(coreGeo, coreMat);
      coreMesh.position.set(pos[0], pos[1], pos[2]);
      this.group.add(coreMesh);
      this.foodMeshes.push(coreMesh);

      // Scent Halo (transparent wireframe sphere)
      const scentGeo = new THREE.SphereGeometry(scentRad, 16, 16);
      const scentMat = new THREE.MeshBasicMaterial({
        color: 0x10b981,
        wireframe: true,
        transparent: true,
        opacity: 0.08
      });
      const scentMesh = new THREE.Mesh(scentGeo, scentMat);
      scentMesh.position.set(pos[0], pos[1], pos[2]);
      this.group.add(scentMesh);
    });
  }

  public update(time: number): void {
    // Pulse food source glow
    const pulse = 0.8 + 0.2 * Math.sin(time * 3);
    this.foodMeshes.forEach((mesh) => {
      (mesh.material as THREE.MeshStandardMaterial).emissiveIntensity = pulse;
    });
  }
}
