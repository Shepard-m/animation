import type { Application, Texture } from 'pixi.js';

export type TLevelPlatform = { x: number; y: number; w: number; h: number; isSmall?: boolean; isWin?: boolean };

export const createPositionPlatform = (
	platform: Texture,
	smallPlatform: Texture,
	app: Application,
): TLevelPlatform[] => {
	const bottomScreen = app.screen.height - platform.height;
	const MAX_LENGTH_JUMP = 150;

	return [
		{ x: -1, y: bottomScreen, w: platform.width, h: platform.height },
		{ x: platform.width - 3, y: bottomScreen, w: platform.width, h: platform.height },
		{
			x: platform.width * 2 + 150,
			y: bottomScreen,
			w: platform.width,
			h: platform.height,
		},
		{
			x: platform.width * 3,
			y: bottomScreen - 200,
			w: platform.width,
			h: platform.height,
		},
		{
			x: platform.width * 3 + platform.width - 3,
			y: bottomScreen,
			w: platform.width,
			h: platform.height,
		},
		{
			x: platform.width * 4 + platform.width / 4,
			y: bottomScreen,
			w: platform.width,
			h: platform.height,
		},
		{
			x: platform.width * 5 + platform.width / 2,
			y: bottomScreen,
			w: platform.width,
			h: platform.height,
		},
		{
			x: platform.width * 6,
			y: bottomScreen - smallPlatform.height + 2,
			w: smallPlatform.width,
			h: smallPlatform.height,
			isSmall: true,
		},
		{
			x: platform.width * 6 + smallPlatform.width * 1.5,
			y: bottomScreen - smallPlatform.height + 2,
			w: platform.width,
			h: platform.height,
		},
		{
			x: platform.width * 7 + smallPlatform.width * 2,
			y: bottomScreen - smallPlatform.height,
			w: platform.width,
			h: platform.height,
		},
		{
			x: platform.width * 8 + smallPlatform.width * 2.5,
			y: bottomScreen,
			w: platform.width,
			h: platform.height,
		},
		{
			x: platform.width * 10 + smallPlatform.width * 1.1,
			y: bottomScreen,
			w: smallPlatform.width,
			h: smallPlatform.height,
			isSmall: true,
		},
		{
			x: platform.width * 10 + smallPlatform.width * 2.7,
			y: bottomScreen,
			w: smallPlatform.width,
			h: smallPlatform.height,
			isSmall: true,
		},
		{
			x: platform.width * 12 + smallPlatform.width / 2,
			y: bottomScreen,
			w: platform.width,
			h: platform.height,
		},
		{
			x: platform.width * 13 + smallPlatform.width / 2 - 2,
			y: bottomScreen,
			w: platform.width,
			h: platform.height,
		},
		{
			x: platform.width * 14 + smallPlatform.width - 20,
			y: bottomScreen - 200,
			w: smallPlatform.width,
			h: smallPlatform.height / 2,
			isSmall: true,
		},
		{
			x: platform.width * 14 + smallPlatform.width * 2 + MAX_LENGTH_JUMP,
			y: bottomScreen - 200,
			w: smallPlatform.width,
			h: smallPlatform.height / 2,
			isSmall: true,
		},
		{
			x: platform.width * 14 + smallPlatform.width * 3.5 + MAX_LENGTH_JUMP + 10,
			y: bottomScreen - 200,
			w: smallPlatform.width,
			h: smallPlatform.height / 2,
			isSmall: true,
		},
		{
			x: platform.width * 14 + smallPlatform.width * 5 + MAX_LENGTH_JUMP + 20,
			y: bottomScreen - 200,
			w: smallPlatform.width,
			h: smallPlatform.height / 2,
			isSmall: true,
		},
		{
			x: platform.width * 17.5,
			y: bottomScreen,
			w: platform.width,
			h: platform.height,
		},
		{
			x: platform.width * 18.5 - 2,
			y: bottomScreen,
			w: platform.width,
			h: platform.height,
		},
		{
			x: platform.width * 19.5 - 4,
			y: bottomScreen,
			w: platform.width,
			h: platform.height,
		},
		{
			x: platform.width * 20.5 + MAX_LENGTH_JUMP,
			y: bottomScreen,
			w: smallPlatform.width,
			h: smallPlatform.height,
			isSmall: true,
		},
		{
			x: platform.width * 21.5 + smallPlatform.width,
			y: bottomScreen - smallPlatform.height / 2,
			w: smallPlatform.width,
			h: smallPlatform.height / 1.1,
			isSmall: true,
		},

		{
			x: platform.width * 21.5,
			y: bottomScreen,
			w: platform.width,
			h: platform.height,
		},
		{
			x: platform.width * 22.5,
			y: bottomScreen - smallPlatform.height / 2,
			w: smallPlatform.width,
			h: smallPlatform.height,
			isSmall: true,
		},
		{
			x: platform.width * 22.5 + smallPlatform.width - 2,
			y: bottomScreen - smallPlatform.height,
			w: smallPlatform.width,
			h: smallPlatform.height,
			isSmall: true,
			isWin: true,
		},
		{
			x: platform.width * 22.5 + smallPlatform.width * 2 - 6,
			y: bottomScreen - smallPlatform.height,
			w: smallPlatform.width,
			h: smallPlatform.height,
			isSmall: true,
		},
		{
			x: platform.width * 22.5 + smallPlatform.width * 3 - 10,
			y: bottomScreen - smallPlatform.height,
			w: smallPlatform.width,
			h: smallPlatform.height,
			isSmall: true,
		},
		{
			x: platform.width * 22.5 + smallPlatform.width * 4 - 14,
			y: bottomScreen - smallPlatform.height,
			w: smallPlatform.width,
			h: smallPlatform.height,
			isSmall: true,
		},
		{
			x: platform.width * 22.5 + smallPlatform.width * 5 - 18,
			y: bottomScreen - smallPlatform.height,
			w: smallPlatform.width,
			h: smallPlatform.height,
			isSmall: true,
		},
		{
			x: platform.width * 22.5 - 4,
			y: bottomScreen,
			w: platform.width,
			h: platform.height,
		},
		{
			x: platform.width * 23.5 - 6,
			y: bottomScreen,
			w: platform.width,
			h: platform.height,
		},
		{
			x: platform.width * 24.5 - 8,
			y: bottomScreen,
			w: platform.width,
			h: platform.height,
		},
	];
};
