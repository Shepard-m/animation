import spritePlatform from '@/assets/mario-game/platform.png';
import spritePlatformSmall from '@/assets/mario-game/platformSmallTall.png';
import background from '@/assets/mario-game/background.png';
import hills from '@/assets/mario-game/hills.png';
import playerSpriteRunLeft from '@/assets/mario-game/spriteRunLeft.png';
import playerSpriteRunRight from '@/assets/mario-game/spriteRunRight.png';
import playerSpriteStandLeft from '@/assets/mario-game/spriteStandLeft.png';
import playerSpriteStandRight from '@/assets/mario-game/spriteStandRight.png';
import flagSprite from '@/assets/mario-game/flag.png';

import { Texture, Assets, Rectangle, AnimatedSprite } from 'pixi.js';

type AssetsMap = {
	alias: TAliasParts;
	src: string;
};
type TMapTextures = Record<TAliasParts, Texture>;
export type TAliasParts = (typeof aliasParts)[number];

export const aliasParts = [
	'platform',
	'platformSmallTall',
	'background',
	'hills',
	'playerSpriteRunLeft',
	'playerSpriteRunRight',
	'playerSpriteStandLeft',
	'playerSpriteStandRight',
	'flagSprite',
] as const;

export const assetsMarioMap = [
	{ alias: 'platform', src: spritePlatform },
	{ alias: 'platformSmallTall', src: spritePlatformSmall },

	{ alias: 'background', src: background },
	{ alias: 'hills', src: hills },

	{ alias: 'playerSpriteRunLeft', src: playerSpriteRunLeft },
	{ alias: 'playerSpriteRunRight', src: playerSpriteRunRight },

	{ alias: 'playerSpriteStandLeft', src: playerSpriteStandLeft },
	{ alias: 'playerSpriteStandRight', src: playerSpriteStandRight },

	{ alias: 'flagSprite', src: flagSprite },
] satisfies AssetsMap[];

export const loadTextureMario = async () => {
	await Assets.load<TMapTextures>(assetsMarioMap);
};

export function getTexture(key: TAliasParts): Texture {
	return Assets.get<Texture>(key);
}

export type TGetSpriteProps = {
	key: TAliasParts;
	framesCount: number;
	autoUpdate?: boolean;
	widthForCanvas: number;
	heightForCanvas: number;
};

export const getSprite = ({ key, framesCount, autoUpdate, widthForCanvas, heightForCanvas }: TGetSpriteProps) => {
	const selectedTexture = Assets.get<Texture>(key);
	const width = selectedTexture.width / framesCount;
	const height = selectedTexture.height;

	const frames: Texture[] = [];

	for (let i = 0; i < framesCount; i++) {
		const texture = new Texture({
			source: selectedTexture.source,
			frame: new Rectangle(i * width, 0, width, height),
		});

		frames.push(texture);
	}

	const sprite = new AnimatedSprite(frames, autoUpdate);
	sprite.width = widthForCanvas;
	sprite.height = heightForCanvas;

	return sprite;
};
