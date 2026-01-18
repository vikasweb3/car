import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.158.0/build/three.module.js";

// ================== BASIC SETUP ==================
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);

// Camera
const camera = new THREE.PerspectiveCamera(
  70,
  window.innerWidth / window.innerHeight,
  0.1,
  2000
);

// Renderer
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);

// ================== LIGHTS ==================
const sun = new THREE.DirectionalLight(0xffffff, 1.2);
sun.position.set(50, 100, 50);
sun.castShadow = true;
scene.add(sun);

scene.add(new THREE.AmbientLight(0xffffff, 0.4));

// ================== GROUND ==================
const groundGeo = new THREE.PlaneGeometry(500, 500);
const groundMat = new THREE.MeshStandardMaterial({ color: 0x1c7c2e });
const ground = new THREE.Mesh(groundGeo, groundMat);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// ================== ROAD ==================
const roadGeo = new THREE.PlaneGeometry(20, 500);
const roadMat = new THREE.MeshStandardMaterial({ color: 0x333333 });
const road = new THREE.Mesh(roadGeo, roadMat);
road.rotation.x = -Math.PI / 2;
road.position.y = 0.01;
road.receiveShadow = true;
scene.add(road);

// ================== CAR ==================
const carGroup = new THREE.Group();

// Body
const bodyGeo = new THREE.BoxGeometry(1.8, 0.6, 3.5);
const bodyMat = new THREE.MeshStandardMaterial({ color: 0xff0000 });
const body = new THREE.Mesh(bodyGeo, bodyMat);
body.castShadow = true;
body.position.y = 0.6;
carGroup.add(body);

// Cabin
const cabinGeo = new THREE.BoxGeometry(1.4, 0.6, 1.8);
const cabinMat = new THREE.MeshStandardMaterial({ color: 0xffffff });
const cabin = new THREE.Mesh(cabinGeo, cabinMat);
cabin.position.y = 1.0;
cabin.position.z = -0.3;
cabin.castShadow = true;
carGroup.add(cabin);

// Wheels
function createWheel(x, z) {
  const wheelGeo = new THREE.CylinderGeometry(0.4, 0.4, 0.4, 16);
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111111 });
  const wheel = new THREE.Mesh(wheelGeo, wheelMat);
  wheel.rotation.z = Math.PI / 2;
  wheel.position.set(x, 0.4, z);
  wheel.castShadow = true;
  carGroup.add(wheel);
}

createWheel(0.9, 1.2);
createWheel(-0.9, 1.2);
createWheel(0.9, -1.2);
createWheel(-0.9, -1.2);

scene.add(carGroup);

// ================== CONTROLS ==================
const keys = {};
window.addEventListener("keydown", e => keys[e.key] = true);
window.addEventListener("keyup", e => keys[e.key] = false);

// ================== CAR PHYSICS ==================
let speed = 0;
const maxSpeed = 0.6;
const acceleration = 0.015;
const friction = 0.98;
const turnSpeed = 0.03;

// ================== CAMERA SETUP ==================
camera.position.set(0, 5, 10);

// ================== GAME LOOP ==================
function animate() {
  requestAnimationFrame(animate);

  // Acceleration
  if (keys["ArrowUp"]) speed = Math.min(speed + acceleration, maxSpeed);
  if (keys["ArrowDown"]) speed = Math.max(speed - acceleration, -maxSpeed / 2);

  speed *= friction;

  // Turning
  if (keys["ArrowLeft"]) carGroup.rotation.y += turnSpeed * (speed / maxSpeed);
  if (keys["ArrowRight"]) carGroup.rotation.y -= turnSpeed * (speed / maxSpeed);

  // Movement
  carGroup.position.x -= Math.sin(carGroup.rotation.y) * speed;
  carGroup.position.z -= Math.cos(carGroup.rotation.y) * speed;

  // Camera follow
  const camX = carGroup.position.x + Math.sin(carGroup.rotation.y) * 10;
  const camZ = carGroup.position.z + Math.cos(carGroup.rotation.y) * 10;

  camera.position.lerp(new THREE.Vector3(camX, 5, camZ), 0.1);
  camera.lookAt(carGroup.position.x, 1, carGroup.position.z);

  renderer.render(scene, camera);
}

animate();

// ================== RESIZE ==================
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
