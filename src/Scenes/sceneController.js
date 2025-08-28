import { initGarage } from "./garage";
import { initPrimalArena } from "./primal";

export const SCENES = {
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