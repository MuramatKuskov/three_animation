import * as THREE from 'three';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';
import { FontLoader } from 'three/examples/jsm/Addons.js';
import { scene, setCameraForSpaceship, textScene, controls } from '../renderSetup.js';
import { SCENES } from '../Scenes/sceneController.js';

const UI_CONTAINER = document.getElementById("UI");

const MODEL_TEXT_DESCRIPTION = [
	{
		name: "Explorer",
		description: `Explorer.
		Traverse the unknown.`,
		characteristics: ["Generic", "Multi-role"]
	},
	{
		name: "Skydiver",
		description: `Skydiver.
		Experience the thrill.`,
		characteristics: ["Aerial", "Stealth"]
	},
	{
		name: "Bounty Hunter",
		description: `Bounty Hunter.
		Track down the elusive.`,
		characteristics: ["Tracking", "Combat"]
	}
];

const loader = new FontLoader();

export function createGarageLayout() {
	// set up camera position for this scene
	setCameraForSpaceship();
	// create title and text layout
	createTitle("Garage");
	createTextLayout();
	// create buttons
	createTurretButton();
	createPewPewButton();
	// create modification carousel
	createModificationCarousel();
}

function createTitle(text) {
	loader.load('Assets/fonts/helvetiker_regular.typeface.json', font => {
		const obj = new THREE.Object3D();
		obj.position.set(-25, 230, -500);
		obj.max

		const geometry = new TextGeometry(text, {
			font: font,
			size: 60,
			depth: 6,
			curveSegments: 12,
			bevelEnabled: false,
			bevelThickness: 4,
			bevelSize: 4,
			bevelOffset: 0,
			bevelSegments: 5
		});

		// Create a mesh and add it to the scene
		const titleMesh = new THREE.Mesh(geometry,
			new THREE.MeshLambertMaterial({
				color: 0x3d3d3d,
				wireframe: true
			})
		);
		titleMesh.name = "Title";
		titleMesh.position.x = -100;
		obj.add(titleMesh);
		textScene.add(obj);

		// custom controls for title rotation
		controls.addEventListener('change', () => {
			// margins
			const minAzimuth = -Math.PI / 5;
			const maxAzimuth = Math.PI / 5;
			const minElevation = -Math.PI / 7;
			const maxElevation = Math.PI / 7;
			// get updated angles
			let azimuth = controls.getAzimuthalAngle();
			let elevation = controls.getPolarAngle();
			// clamp angles
			azimuth = Math.max(minAzimuth, Math.min(maxAzimuth, azimuth));
			elevation = Math.max(minElevation, Math.min(maxElevation, elevation - Math.PI / 2));
			// apply angles
			obj.rotation.y = azimuth;
			titleMesh.rotation.x = elevation;
		});
	});
}

function createTextLayout() {
	const textContainer = document.createElement("div");
	textContainer.classList.add("text-layout", "garage-text");

	// Create description and characteristics elements
	const descParagraph = document.createElement("p");
	const charList = document.createElement("ul");
	descParagraph.className = "model-description";
	charList.className = "model-characteristics";

	// Append elements to the text container
	textContainer.appendChild(descParagraph);
	textContainer.appendChild(charList);
	UI_CONTAINER.appendChild(textContainer);

	// Initialize with the first model's info
	updateModelInfo(0);
}

function createModificationCarousel() {
	const carousel = document.createElement("div");
	carousel.className = "model-carousel";

	// Create model thumbnails
	for (let i = 0; i < MODEL_TEXT_DESCRIPTION.length; i++) {
		const modelThumbnail = document.createElement("img");
		modelThumbnail.src = `Assets/spaceship/model${i + 1}.png`;
		modelThumbnail.alt = `Model ${i}`;
		// Добавляем обработчик клика для обновления информации о модели
		modelThumbnail.addEventListener("click", () => changeShipModification(i));
		carousel.appendChild(modelThumbnail);
	}

	UI_CONTAINER.appendChild(carousel);
}

function changeShipModification(targetIndex) {
	const currentIndex = SCENES.garage.objects.spaceship.model.clipNumber;

	if (currentIndex === targetIndex) return;

	const mainExhaust = SCENES.garage.objects.spaceship.model.scene.getObjectByName("EngineExhaustParticles");
	const copy1 = SCENES.garage.objects.spaceship.model.scene.getObjectByName("EngineExhaustParticles_Cpy1");
	const copy2 = SCENES.garage.objects.spaceship.model.scene.getObjectByName("EngineExhaustParticles_Cpy2");

	if (mainExhaust) mainExhaust.visible = false;
	if (copy1) copy1.visible = false;
	if (copy2) copy2.visible = false;

	SCENES.garage.objects.spaceship.model.clipNumber = targetIndex;
	updateModelInfo(targetIndex);

	const action = SCENES.garage.objects.spaceship.mixer
		.clipAction(SCENES.garage.objects.spaceship.model.animations[0], SCENES.garage.objects.spaceship.model.scene);

	if (targetIndex === 0) {
		if (currentIndex === 1) {
			action.timeScale = -1;
			return;
		}
		action.time = 0;
		action.timeScale = 1;
	} else if (targetIndex === 1) {
		if (currentIndex === 2) {
			action.time = 9;
			action.timeScale = -1;
			return;
		}
		action.time = 3.7;
		action.timeScale = 1;
	} else if (targetIndex === 2) {
		action.time = 6;
		action.timeScale = 1;
	}
}

function createTurretButton() {
	const button = document.createElement("button");
	button.className = "add-turret-button";
	const turretThumbnail = document.createElement("img");
	turretThumbnail.src = `Assets/spaceship/turret-icon.svg`;
	turretThumbnail.alt = `Add Railgun Turret`;
	button.appendChild(turretThumbnail);

	button.addEventListener("click", () => {
		// const railgun = scene.children[1].children[1];
		const railgun = SCENES.garage.objects.railgun.model.scene;
		// toggle railgun
		railgun.visible = !railgun.visible;

		if (railgun.visible) {
			const action1 = SCENES.garage.objects.railgun.mixer.clipAction(SCENES.garage.objects.railgun.model.animations[0], SCENES.garage.objects.railgun.model.scene);
			action1.reset();
			const action2 = SCENES.garage.objects.railgun.mixer.clipAction(SCENES.garage.objects.railgun.model.animations[1], SCENES.garage.objects.railgun.model.scene);
			action2.reset();
		}

		// animate appearance
		railgun.position.setY(-1.5);

		// update button appearance
		button.classList.toggle("active", railgun.visible);
	});

	UI_CONTAINER.appendChild(button);
}

function createPewPewButton() {
	const button = document.createElement("button");
	button.className = "pew-pew-button hidden";
	const shotThumbnail = document.createElement("img");
	shotThumbnail.src = `Assets/spaceship/shot.png`;
	shotThumbnail.alt = `Shoot!`;
	button.appendChild(shotThumbnail);

	button.addEventListener("click", () => {
		const railgun = SCENES.garage.objects.railgun.model.scene;
		const action = SCENES.garage.objects.railgun.mixer.clipAction(SCENES.garage.objects.railgun.model.animations[1], railgun);

		if (action.time < action.getClip().duration) return;

		const projectile = railgun.children.find(child => child.name === "RailgunProjectile");
		const tracer = railgun.children.find(child => child.name === "RailgunTracer");
		// trigger pew pew animation
		projectile.visible = true;
		tracer.visible = true;
		tracer.userData.animStart = performance.now();
	});

	UI_CONTAINER.appendChild(button);
}

function updateModelInfo(modelIndex) {
	const currentModel = MODEL_TEXT_DESCRIPTION[modelIndex];
	const descParagraph = document.querySelector(".model-description");
	const charList = document.querySelector(".model-characteristics");

	descParagraph.innerText = currentModel.description;
	charList.innerHTML = "";
	currentModel.characteristics.forEach(char => {
		const listItem = document.createElement("li");
		listItem.innerText = char;
		charList.appendChild(listItem);
	});
}