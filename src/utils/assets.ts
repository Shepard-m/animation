import { type TMapTextures, assetsMarioMap } from '@/tasks/mario-game/utils/assets';
import { assetsMap, type TAliasParts as TTankAliasParts } from '@/tasks/tanks/assetsMap';
import { Assets, Texture } from 'pixi.js';

export type ProgressCallback = (progress: number) => void;
type TankTextures = Record<TTankAliasParts, Texture>;

export const loadMarioTextures = async (onProgress?: ProgressCallback) => {
	try {
		await Assets.load<TMapTextures>(assetsMarioMap, onProgress);
	} catch {
		throw new Error(`Error loadMarioTextures`);
	}
};

export const loadTankTextures = async (onProgress?: ProgressCallback) => {
	try {
		await Assets.load<TankTextures>(assetsMap.sprites, onProgress);
	} catch {
		throw new Error(`Error loadTankTextures`);
	}
};
