import { initGarage } from "./garage";
import { initPrimalArena } from "./primal";

// switched to rel path after recent deploy
export const SCENES = {
	garage: {
		init: initGarage,
		clips: {
			ship_modification: [
				{
					start: 0,
					end: 3.2
				},
				{
					start: 3.3,
					end: 5.5
				},
				{
					start: 5.6,
					end: 9.3
				}
			]
		},
		objects: {
			spaceship: {
				path: './Models/spaceship/scene.gltf',
				model: null,
				mixer: null
			},
			railgun: {
				path: './Models/railgun_turret/scene.gltf',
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
				path: './Models/wyvern/scene.gltf',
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