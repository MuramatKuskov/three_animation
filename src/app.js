import * as THREE from 'three';
import { renderer, scene, camera, controls, textScene, textCamera } from './renderSetup.js';
import { animateTracer, animateProjectile, initGarage, animateSplashMorph } from './Scenes/garage.js';
import { initPrimalArena } from './Scenes/primal.js';

const clock = new THREE.Clock();

let clipNumber = 0;

const SCENES = {
	garage: {
		init: initGarage,
		clips: {
			ship_modification: [
				{
					start: 0,
					end: 91
				},
				{
					start: 92,
					end: 120
				},
				{
					start: 121,
					end: 200
				}
			]
		},
		objects: {
			spaceship: {
				path: '/Models/spaceship/scene.gltf',
				model: null,
				mixer: null
			},
			railgun: {
				path: '/Models/railgun_turret/scene.gltf',
				model: null,
				mixer: null
			}
		}
	},
	primal_arena: {
		init: initPrimalArena,
		clips: null,
		objects: {
			wyvern: {
				path: '/Models/wyvern/scene.gltf',
				model: null,
				mixer: null
			},
			komodo: {
				path: '/Models/komodo/scene.gltf',
				model: null,
				mixer: null
			},
			phoenix_bird: {
				path: '/Models/phoenix_bird/scene.gltf',
				model: null,
				mixer: null
			}
		}
	},
	current: "garage"
}

async function main() {
	await SCENES[SCENES.current].init(SCENES[SCENES.current].objects, SCENES[SCENES.current].clips.ship_modification);

	// start animation loop
	renderer.setAnimationLoop(() => animate());
}

function animate() {
	const delta = clock.getDelta();

	const particles = scene.getObjectByName("SplashParticles");
	if (particles) {
		animateSplashMorph(particles, delta);
	}

	// config anims for each model
	Object.entries(SCENES[SCENES.current].objects)
		.forEach(([name, data]) => handleAnimations(name, data, delta));

	renderer.render(scene, camera);
	renderer.render(textScene, textCamera);
}

function handleAnimations(name, { model, mixer }, delta) {
	if (!model || !model.animations || !mixer) return console.warn(`Missing properties for model: ${name}`);

	mixer.update(delta);
	let action = mixer.clipAction(model.animations[clipNumber], model.scene);

	if (name === "railgun") {
		action.setLoop(THREE.LoopOnce);
		action.play();

		if (model.scene.position.y < model.scene.userData.default.position.y) {
			model.scene.position.y += 0.03;
		}
		const tracer = model.scene.children
			.find(child => child.name === "RailgunTracer");
		const projectile = model.scene.children
			.find(child => child.name === "RailgunProjectile");

		if (tracer.visible) {
			animateTracer(tracer, projectile);
		}
		// if (projectile.visible) {
		// 	animateProjectile(projectile);
		// }
		return;
	} else if (name === "spaceship") {
		action.setLoop(THREE.LoopOnce).clampWhenFinished = true;
		action.play();
		return;
	}

	action.play();
}



main();