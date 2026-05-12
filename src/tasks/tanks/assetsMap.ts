import GunConnectorD from '../../assets/tank/gun_connectors/GunConnectorD.png';
import HeavyGunB from '../../assets/tank/guns/HeavyGunB.png';
import HeavyHullB from '../../assets/tank/hulls/HeavyHullB.png';
import HeavyTowerB from '../../assets/tank/towers/HeavyTowerB.png';
import TrackСFrame1 from '../../assets/tank/tracks/TrackСFrame1.png';
import TrackСFrame2 from '../../assets/tank/tracks/TrackСFrame2.png';
import LightShell from '../../assets/tank/bullets/LightShell.png';

export type TAliasParts = (typeof aliasParts)[number];

export const aliasParts = [
	'GunConnectorD',
	'HeavyGunB',
	'HeavyHullB',
	'HeavyTowerB',
	'TrackСFrame1',
	'TrackСFrame2',
	'LightShell',
] as const;

type AssetsMap = {
	sprites: {
		alias: TAliasParts;
		src: string;
	}[];
};

export const assetsMap = {
	sprites: [
		{ alias: 'GunConnectorD', src: GunConnectorD },

		{ alias: 'HeavyGunB', src: HeavyGunB },

		{ alias: 'HeavyHullB', src: HeavyHullB },

		{ alias: 'HeavyTowerB', src: HeavyTowerB },

		{ alias: 'TrackСFrame1', src: TrackСFrame1 },
		{ alias: 'TrackСFrame2', src: TrackСFrame2 },

		{ alias: 'LightShell', src: LightShell },
	],
} satisfies AssetsMap;
