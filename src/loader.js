import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const loader = new GLTFLoader();

export async function loadSceneObjects(objectsData) {
	const promises = Object.entries(objectsData).map(([name, objData]) => {
		return new Promise((resolve, reject) => {
			loader.load(objData.path, (gltf) => {
				gltf.name = name;
				objData.model = gltf;
				objData.model.clipNumber = 0;
				objData.mixer = new THREE.AnimationMixer(objData.model);
				resolve();
			}, undefined, (error) => {
				console.error(`Error loading model ${name}:`, error);
				reject(error);
			});
		});
	});

	return Promise.all(promises);
}
