import { Container, Sprite } from 'pixi.js';
import type { Entity } from './template';
import type { TLevelPlatform } from '../utils/constant';
import { getTexture } from '../utils/assets';

type TPositionPlatform = TLevelPlatform;
type PlatformConstructor = {
	position: TPositionPlatform;
	isSmallVariant: boolean;
};

export class Platform implements Entity<number> {
	view = new Container();

	private sprite: Sprite | null;

	private x: number;
	private y: number;
	private width: number;
	private height: number;
	private isSmallVariant: boolean;

	constructor({ position: { x, y, w, h }, isSmallVariant }: PlatformConstructor) {
		this.x = x;
		this.y = y;
		this.width = w;
		this.height = h;
		this.isSmallVariant = isSmallVariant;

		this.sprite = null;
	}

	init = () => {
		this.draw();
	};

	update(worldOffsetX: number) {
		this.view.x = this.x + worldOffsetX;
	}

	draw = () => {
		const texture = this.isSmallVariant ? getTexture('platformSmallTall') : getTexture('platform');
		this.sprite = new Sprite(texture);
		this.sprite.width = this.width;
		this.sprite.height = this.height;

		this.view.addChild(this.sprite);
		this.view.position.set(this.x, this.y);
	};
}
