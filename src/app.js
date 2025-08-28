import * as THREE from 'three';
import { renderer, scene, camera, controls, textScene, textCamera } from './renderSetup.js';
import { animateTracer, animateProjectile, initGarage, animateSplashMorph, animateHovering } from './Scenes/garage.js';
import { initPrimalArena } from './Scenes/primal.js';
import { SCENES } from './Scenes/sceneController.js';

const clock = new THREE.Clock();

let clipNumber = 0;

async function main() {
	await SCENES[SCENES.current].init(SCENES[SCENES.current].objects, SCENES[SCENES.current].clips.ship_modification);

	// start animation loop
	renderer.setAnimationLoop(() => animate());
}

function animate() {
	const delta = clock.getDelta();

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
		let action2 = mixer.clipAction(model.animations[clipNumber + 1], model.scene);

		action.setLoop(THREE.LoopOnce);
		action.play();

		action2.setLoop(THREE.LoopOnce);
		action2.play();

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

		animateHovering(model);

		// eng exhaust / particles
		const exhaust = scene.getObjectByName("EngineExhaustParticles");
		const exhaustCpy1 = scene.getObjectByName("EngineExhaustParticles_Cpy1");
		const exhaustCpy2 = scene.getObjectByName("EngineExhaustParticles_Cpy2");

		if (exhaust) {
			animateSplashMorph(exhaust, delta);
		}
		if (exhaustCpy1) {
			animateSplashMorph(exhaustCpy1, delta);
		}
		if (exhaustCpy2) {
			animateSplashMorph(exhaustCpy2, delta);
		}
		return;
	}

	action.play();
}



main();