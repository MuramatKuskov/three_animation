import * as THREE from "three";
import { TextGeometry } from "three/addons/geometries/TextGeometry.js";
import { FontLoader } from "three/examples/jsm/Addons.js";
import { scene, setCameraForSpaceship, textScene, controls } from "/src/renderSetup.js";
const UI_CONTAINER = document.getElementById("UI");

export function createPrimalLayout() {
	console.warn("Creating Primal Layout");

}