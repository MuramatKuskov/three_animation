import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/Addons.js";

export const renderer = new THREE.WebGLRenderer({
	antialias: true,
	alpha: true,
});
renderer.autoClear = false;
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
document.body.appendChild(renderer.domElement);

// const UIDomElement = document.getElementById("UI");
// document.body.insertBefore(renderer.domElement, UIDomElement);

export const scene = new THREE.Scene();
export const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 20;
export const controls = new OrbitControls(camera, renderer.domElement);
controls.enablePan = false;

export const textScene = new THREE.Scene();
export const textCamera = new THREE.OrthographicCamera(-window.innerWidth / 2, window.innerWidth / 2, window.innerHeight / 2, -window.innerHeight / 2, 1, 1000);
textCamera.position.z = 30;

const light = new THREE.DirectionalLight(0xffffff, 3);
light.position.set(-1, 2, 4);
scene.add(light);
textScene.add(light.clone());

export function setCameraForSpaceship() {
	camera.position.set(6, 10, 8);
	camera.lookAt(0, 0, 0);
	controls.update();
}