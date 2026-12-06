import * as THREE from 'three';

// Static Shared Geometries to eliminate thousands of WebGL buffer allocations
const sharedThoraxGeo = new THREE.SphereGeometry(0.5, 8, 8);
sharedThoraxGeo.scale(1.0, 0.8, 1.4);

const sharedHeadGeo = new THREE.SphereGeometry(0.35, 8, 8);

const sharedEyeGeo = new THREE.SphereGeometry(0.14, 6, 6);

const sharedAbdomenGeo = new THREE.SphereGeometry(0.55, 8, 8);
sharedAbdomenGeo.scale(0.85, 0.7, 1.8);

const sharedWingGeo = new THREE.PlaneGeometry(0.6, 1.4);
sharedWingGeo.translate(0.3, 0, 0.5); // Pivot at wing hinge

// Shared Static Materials
const sharedEyeMat = new THREE.MeshStandardMaterial({
  color: 0xdc2626,
  roughness: 0.1,
  emissive: 0x991b1b,
  emissiveIntensity: 0.4
});

const sharedWingMat = new THREE.MeshStandardMaterial({
  color: 0xe2e8f0,
  transparent: true,
  opacity: 0.65,
  side: THREE.DoubleSide,
  roughness: 0.1,
  metalness: 0.8
});

// Reusable scratch vectors to avoid per-frame GC allocations
const _tmpV = new THREE.Vector3();
const _tmpTargetQuat = new THREE.Quaternion();
const _forward = new THREE.Vector3(0, 0, 1);

export class FlyModel {
  public mesh: THREE.Group;
  public bodyMesh: THREE.Mesh;
  public headMesh: THREE.Mesh;
  public abdomenMesh: THREE.Mesh;
  public leftWing: THREE.Mesh;
  public rightWing: THREE.Mesh;
  public id: string;
  private wingFlapPhase: number = 0;
  private bodyMat: THREE.MeshStandardMaterial;

  constructor(id: string) {
    this.id = id;
    this.mesh = new THREE.Group();
    this.wingFlapPhase = Math.random() * Math.PI * 2;

    // Body material (unique per fly for physiological color mapping)
    this.bodyMat = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      roughness: 0.5,
      metalness: 0.2
    });

    // 1. Thorax (Central body)
    this.bodyMesh = new THREE.Mesh(sharedThoraxGeo, this.bodyMat);
    this.bodyMesh.userData = { flyId: id };
    this.mesh.add(this.bodyMesh);

    // 2. Head with Compound Eyes
    this.headMesh = new THREE.Mesh(sharedHeadGeo, this.bodyMat);
    this.headMesh.position.set(0, 0.1, 0.7);
    this.mesh.add(this.headMesh);

    const leftEye = new THREE.Mesh(sharedEyeGeo, sharedEyeMat);
    leftEye.position.set(0.2, 0.15, 0.8);
    const rightEye = new THREE.Mesh(sharedEyeGeo, sharedEyeMat);
    rightEye.position.set(-0.2, 0.15, 0.8);
    this.mesh.add(leftEye);
    this.mesh.add(rightEye);

    // 3. Abdomen (Rear body)
    this.abdomenMesh = new THREE.Mesh(sharedAbdomenGeo, this.bodyMat);
    this.abdomenMesh.position.set(0, -0.05, -1.0);
    this.mesh.add(this.abdomenMesh);

    // 4. Wings (Semi-transparent planes)
    this.leftWing = new THREE.Mesh(sharedWingGeo, sharedWingMat);
    this.leftWing.position.set(0.3, 0.35, 0.1);
    this.leftWing.rotation.x = Math.PI / 2;
    this.mesh.add(this.leftWing);

    this.rightWing = new THREE.Mesh(sharedWingGeo, sharedWingMat);
    this.rightWing.position.set(-0.3, 0.35, 0.1);
    this.rightWing.rotation.x = Math.PI / 2;
    this.rightWing.scale.x = -1; // Mirror right wing
    this.mesh.add(this.rightWing);
  }

  public update(
    position: [number, number, number],
    velocity: [number, number, number],
    speed: number,
    colorHex: number,
    isSelected: boolean,
    dt: number
  ): void {
    // Position
    this.mesh.position.set(position[0], position[1], position[2]);

    // Align forward heading with velocity vector (using reusable scratch objects)
    if (speed > 0.05) {
      _tmpV.set(velocity[0], velocity[1], velocity[2]).normalize();
      _tmpTargetQuat.setFromUnitVectors(_forward, _tmpV);
      this.mesh.quaternion.slerp(_tmpTargetQuat, 0.35);
    }

    // Color Shading
    this.bodyMat.color.setHex(colorHex);

    // Highlight selected fly with glowing emissive rim
    if (isSelected) {
      this.bodyMat.emissive.setHex(0x35c8c0);
      this.bodyMat.emissiveIntensity = 0.6;
      this.mesh.scale.set(1.35, 1.35, 1.35);
    } else {
      this.bodyMat.emissive.setHex(0x000000);
      this.bodyMat.emissiveIntensity = 0.0;
      this.mesh.scale.set(1.0, 1.0, 1.0);
    }

    // Wing flapping animation (flap frequency scales with speed)
    const flapSpeed = Math.max(12.0, speed * 18.0);
    this.wingFlapPhase += flapSpeed * dt;
    const flapAngle = Math.sin(this.wingFlapPhase) * 0.45;
    this.leftWing.rotation.z = flapAngle;
    this.rightWing.rotation.z = -flapAngle;
  }

  public dispose(): void {
    this.bodyMat.dispose();
  }
}
