import * as THREE from 'three';
import { createGarageLayout } from '../UI/garageLayout.js';
import { loadSceneObjects } from '../loader.js';
import { scene } from '../renderSetup.js';

export async function initGarage(objects, clips) {
	createGarageLayout();
	await loadSceneObjects(objects);
	addSpaceship(objects, clips);
}

function addSpaceship(objects, clips) {
	const ship = objects.spaceship.model;
	ship.scene.position.set(0, 0, 12);
	setupClips(ship, clips);
	addRailgun(objects);
	// createSplashParticles(ship.scene);
	scene.add(ship.scene);
}

function setupClips(ship, clips) {
	const baseClip = ship.animations[0];
	ship.animations = clips.map((range, idx) => {
		const clip = THREE.AnimationUtils.subclip(baseClip, `clip_${idx}`, range.start, range.end);
		return clip;
	});
}

function createSplashParticles(target) {
	const points = [];
	for (let i = 0; i < 10; i++) {
		points.push(new THREE.Vector2(Math.sin(i * 0.2) * 10 + 5, (i - 5) * 2));
	}
	const particleGeometry = new THREE.LatheGeometry(points);
	const particleMaterial = new THREE.PointsMaterial({
		size: 0.05,
		sizeAttenuation: true,
		color: new THREE.Color(0x117afa)
	});
	const particles = new THREE.Points(particleGeometry, particleMaterial);
	particles.scale.setScalar(0.04);
	particles.position.set(0, 0, -8);
	particles.name = "SplashParticles";
	particles.userData = {
		basePoints: points.map(p => p.clone()),
		morphTime: 0,
		morphing: false,
	};
	target.add(particles);

	particles.startMorph = function (duration = 1.2) {
		this.userData.morphTime = 0;
		this.userData.morphDuration = duration;
		this.userData.morphing = true;
	};
	particles.startMorph();
}

export function animateSplashMorph(particles, delta) {
	if (!particles.userData.morphing) return;

	const { basePoints } = particles.userData;
	let { morphTime, morphDuration, phase } = particles.userData;

	if (!phase) phase = 'draw';

	const t = Math.min(morphTime / morphDuration, 1);
	const ease = 0.5 - 0.5 * Math.cos(Math.PI * t); // ease-in-out

	let newPoints;

	if (phase === 'draw') {
		// Постепенно увеличиваем количество точек, начиная снизу
		const totalPoints = basePoints.length;
		const visiblePoints = Math.floor(ease * totalPoints);

		newPoints = [];
		for (let i = 0; i < visiblePoints; i++) {
			newPoints.push(basePoints[i].clone());
		}
		// Чтобы геометрия не была пустой, всегда минимум 2 точки
		if (newPoints.length < 2 && totalPoints > 1) {
			newPoints.push(basePoints[1].clone());
		}

		// Если вся геометрия нарисована, переходим к фазе "wave"
		if (t >= 1) {
			particles.userData.morphTime = 0;
			particles.userData.phase = 'wave';
		} else {
			particles.userData.morphTime += delta;
		}
	} else {
		// Волна только для верхних точек (y > 0)
		const waveAmplitude = 1.2;
		const waveFrequency = 2.5;
		const waveSpeed = 4;

		newPoints = basePoints.map((p, i) => {
			const wave = Math.sin(waveFrequency * i + waveSpeed * morphTime) * waveAmplitude;
			return new THREE.Vector2(p.x + wave, p.y);
		});
		particles.userData.morphTime += delta;
	}

	// Обновляем геометрию только если есть хотя бы 2 точки
	if (newPoints && newPoints.length >= 2) {
		particles.geometry.dispose();
		particles.geometry = new THREE.LatheGeometry(newPoints);
	}
}

function addRailgun(objects) {
	const railgun = objects.railgun.model.scene;
	railgun.position.set(0, -0.76, -10);
	railgun.rotation.set(0, 0, Math.PI);
	railgun.scale.setScalar(0.1);
	railgun.visible = false;
	railgun.userData = {
		default: {
			position: railgun.position.clone(),
			rotation: railgun.rotation.clone(),
			scale: railgun.scale.clone()
		}
	};

	createTracer(railgun);
	objects.spaceship.model.scene.add(railgun);
}

function createTracer(railgun) {
	const tracerGeometry = new THREE.CapsuleGeometry(0.8, 4, 4, 8);
	const tracerMaterial = new THREE.MeshBasicMaterial({
		color: new THREE.Color(0x1111ff),
		transparent: true,
		opacity: 0.8
	});
	const tracer = new THREE.Mesh(tracerGeometry, tracerMaterial);
	tracer.name = "RailgunTracer";
	tracer.position.set(0, 0, 6);
	tracer.rotation.set(Math.PI / 2, 0, 0);
	tracer.visible = false;
	tracer.userData = {
		default: {
			position: tracer.position.clone(),
			velocity: new THREE.Vector3(0, 0, 30).applyQuaternion(railgun.quaternion)
		},
		animStart: null
	};

	createProjectile(railgun);
	railgun.add(tracer);
}

function createProjectile(railgun) {
	const projectileGeometry = new THREE.CapsuleGeometry(0.8, 3, 4, 8);
	const projectileMaterial = new THREE.MeshBasicMaterial({
		color: new THREE.Color(0x00ffff)
	});
	const projectile = new THREE.Mesh(projectileGeometry, projectileMaterial);
	projectile.name = "RailgunProjectile";
	projectile.position.set(0, 0, 6);
	projectile.rotation.set(Math.PI / 2, 0, 0);
	projectile.visible = false;
	projectile.userData = {
		default: {
			position: projectile.position.clone(),
			velocity: new THREE.Vector3(0, 0, 10).applyQuaternion(railgun.quaternion)
		}
	};

	createProjectileParticles(projectile);
	railgun.add(projectile);
}

function createProjectileParticles(projectile) {
	const particleGeometry = new THREE.CapsuleGeometry(3, 3, 3, 7, 2);
	const particleMaterial = new THREE.PointsMaterial({
		size: 0.05,
		sizeAttenuation: true,
		color: new THREE.Color(0x11aaaa)
	});
	const particles = new THREE.Points(particleGeometry, particleMaterial);
	particles.name = "RailgunParticles";

	projectile.add(particles);
}

export function animateTracer(tracer, projectile) {
	const maxLength = 300;
	const growDuration = 0.5;
	const holdDuration = 0.5;
	const shrinkDuration = 0.5;
	// const totalDuration = growDuration + holdDuration + shrinkDuration;
	const elapsed = (performance.now() - tracer.userData.animStart) / 1000;

	let scaleY = 1;

	if (elapsed < growDuration) {
		// scale changes non linearly, so this needs to be done in a same way
		const velocity = tracer.userData.default.velocity.clone().multiplyScalar(0.4);
		tracer.position.add(velocity);
		const progress = elapsed / growDuration;
		// ease-out
		const easeOut = 1 - Math.pow(1 - progress, 2);
		// const easeOut = Math.sin((progress * Math.PI) / 2);
		scaleY = 1 + easeOut * (maxLength - 1);
	} else if (elapsed < growDuration + holdDuration) {
		scaleY = maxLength;
		if (elapsed > growDuration + (holdDuration / 2)) {
			animateProjectile(projectile);
		}
	} else {
		const velocity = tracer.userData.default.velocity.clone().multiplyScalar(0.6);
		tracer.position.add(velocity);
		const progress = (elapsed - growDuration - holdDuration) / shrinkDuration;
		scaleY = maxLength * (1 - progress);
		animateProjectile(projectile);
	}

	tracer.scale.set(1, scaleY, 1);

	if (tracer.position.length() > 1000) {
		resetTracer(tracer, projectile);
	}
}

export function animateProjectile(projectile) {
	projectile.rotation.y += 0.08;
	projectile.position.add(projectile.userData.default.velocity.clone().multiplyScalar(2));
	if (projectile.position.length() > 1000) {
		resetProjectile(projectile);
	}
}

function resetTracer(tracer, projectile) {
	tracer.visible = false;
	tracer.position.copy(tracer.userData.default.position);
	tracer.scale.set(1, 1, 1);
	resetProjectile(projectile);
}

function resetProjectile(projectile) {
	projectile.visible = false;
	projectile.position.copy(projectile.userData.default.position);
}