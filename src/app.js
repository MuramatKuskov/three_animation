import * as THREE from 'three';
import { renderer, scene, camera, textScene, textCamera } from './renderSetup.js';
import { animateTracer, animateHovering, handleExhaustEffects, animateExhaust } from './Scenes/garage.js';
import { SCENES } from './Scenes/sceneController.js';

const clock = new THREE.Clock();

let spaceshipModificationAction;
let railgunPitchAction;
let railgunRotationAction;

async function main() {
	if (SCENES.current === "garage") {
		await SCENES.garage.init(SCENES.garage.objects);

		spaceshipModificationAction = SCENES.garage.objects.spaceship.mixer.clipAction(SCENES.garage.objects.spaceship.model.animations[0], SCENES.garage.objects.spaceship.model.scene);
		railgunPitchAction = SCENES.garage.objects.railgun.mixer.clipAction(SCENES.garage.objects.railgun.model.animations[0], SCENES.garage.objects.railgun.model.scene);
		railgunRotationAction = SCENES.garage.objects.railgun.mixer.clipAction(SCENES.garage.objects.railgun.model.animations[1], SCENES.garage.objects.railgun.model.scene);

		railgunPitchAction.setLoop(THREE.LoopOnce).clampWhenFinished = true;
		railgunRotationAction.setLoop(THREE.LoopOnce).clampWhenFinished = true;
	}

	// start animation loop
	renderer.setAnimationLoop(() => animate());
}

function animate() {
	const delta = clock.getDelta();

	// config anims for each model
	Object.entries(SCENES[SCENES.current].objects)
		.forEach(([name, data]) => {
			data.mixer.update(delta);

			if (name === "railgun") {
				animateRailgun(data.model);
				return;
			} else if (name === "spaceship") {
				animateSpaceship(data.model, delta);
			}
		});

	renderer.render(scene, camera);
	renderer.render(textScene, textCamera);
}

function animateSpaceship(model, delta) {
	spaceshipModificationAction.play();
	animateHovering(model);
	animateExhaust(model.scene, delta);

	handleSpaceshipModification(model);
}

function handleSpaceshipModification(model) {
	if (spaceshipModificationAction.timeScale > 0) { // Forward playback
		if (model.clipNumber === 0 && spaceshipModificationAction.time >= SCENES.garage.clips.ship_modification[0].end) {
			// stop at end of clip & add exhaust effects
			spaceshipModificationAction.timeScale = 0;
			handleExhaustEffects(model.scene, model.clipNumber);
		} else if (model.clipNumber === 1 && spaceshipModificationAction.time >= SCENES.garage.clips.ship_modification[1].end) {
			// stop at end of clip & add exhaust effects
			spaceshipModificationAction.timeScale = 0;
			handleExhaustEffects(model.scene, model.clipNumber);
		} else if (model.clipNumber === 2 && spaceshipModificationAction.time >= SCENES.garage.clips.ship_modification[2].end) {
			// stop at end of clip & add exhaust effects
			spaceshipModificationAction.timeScale = 0;
			handleExhaustEffects(model.scene, model.clipNumber);
		}
	} else if (spaceshipModificationAction.timeScale < 0) { // Reverse playback
		if (model.clipNumber === 0 && spaceshipModificationAction.time <= SCENES.garage.clips.ship_modification[0].end) {
			// stop at end of clip & add exhaust effects
			spaceshipModificationAction.timeScale = 0;
			handleExhaustEffects(model.scene, model.clipNumber);
		} else if (model.clipNumber === 1 && spaceshipModificationAction.time <= SCENES.garage.clips.ship_modification[1].end) {
			// stop at end of clip & add exhaust effects
			spaceshipModificationAction.timeScale = 0;
			handleExhaustEffects(model.scene, model.clipNumber);
		} else if (model.clipNumber === 2 && spaceshipModificationAction.time <= SCENES.garage.clips.ship_modification[2].end) {
			// stop at end of clip & add exhaust effects
			spaceshipModificationAction.timeScale = 0;
			handleExhaustEffects(model.scene, model.clipNumber);
		}
	}
}

function animateRailgun(model) {
	railgunPitchAction.play();
	railgunRotationAction.play();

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
}

main();