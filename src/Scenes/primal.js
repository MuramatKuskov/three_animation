import * as THREE from "three";
import { createPrimalLayout } from "/src/UI/primalLayout.js";
import { loadSceneObjects } from "../loader.js";
import { scene } from "/src/renderSetup.js";

export async function initPrimalArena(objects) {
	createPrimalLayout();
	await loadSceneObjects(objects);
	const wyvern = objects.wyvern.model.scene;
	const komodo = objects.komodo.model.scene;
	const phoenix = objects.phoenix_bird.model.scene;

	scene.add(wyvern);
	scene.add(komodo);
	scene.add(phoenix);
}