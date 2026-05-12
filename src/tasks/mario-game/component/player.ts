import { AnimatedSprite, Application, Container } from 'pixi.js';
import type { Entity } from './template';
import type { Platform } from './platform';
import { getSprite, getTexture, type TAliasParts, type TGetSpriteProps } from '../utils/assets';
import { Tween } from '@tweenjs/tween.js';
import { SIZE_PLAYER } from '..';

type TPosition = { x: number; y: number };
type TSize = { w: number; h: number };
type TUpdateWorld = (deltaX: number) => void;
type TRestartGame = (type: 'win' | 'lose') => void;
type TVariantAnimPlayer = Extract<
	TAliasParts,
	'playerSpriteRunLeft' | 'playerSpriteRunRight' | 'playerSpriteStandLeft' | 'playerSpriteStandRight'
>;
type TDirection = 'left' | 'right';
type TState = 'idle' | 'run';
type TStateAnimation = {
	direction: TDirection;
	state: TState;
};

type TPlayerConstructor = {
	position: TPosition;
	app: Application;
	size: TSize;
	updateWorld: TUpdateWorld;
	restartGame: TRestartGame;
	platformsClass: Platform[];
};

const AVAILABLE_JUMP = 1;
const SPEED_X = 3;
const MAX_HEIGHT_JUMP = -15;
const START_BACK_SCROLL = 80;

interface TSettingPlayer extends Omit<TGetSpriteProps, 'key'> {
	widthForCanvas: number;
	heightForCanvas: number;
}
const SETTING_PLAYER_STAND: TSettingPlayer = {
	framesCount: 60,
	autoUpdate: true,
	widthForCanvas: 66,
	heightForCanvas: 150,
};
const SETTING_PLAYER_RUN: TSettingPlayer = {
	framesCount: 30,
	autoUpdate: true,
	widthForCanvas: 132,
	heightForCanvas: 150,
};

export class Player implements Entity<boolean> {
	view = new Container();
	private app: Application;
	private isWin = false;
	private winTween: Tween | null = null;

	private position: TPosition;
	private countJump: number = 0;
	private velocity: TPosition = { x: 0, y: 3 };
	private gravity: number = 0.5;
	private keys: Set<string> = new Set();

	private updateWorld: TUpdateWorld;
	private restartGame: TRestartGame;
	private platformsClass: Platform[];

	private mapSprites = new Map<TAliasParts, AnimatedSprite>();
	private settingAnimation: TStateAnimation = {
		direction: 'right',
		state: 'idle',
	};
	private sprite: AnimatedSprite | null = null;

	constructor({ position, app, updateWorld, platformsClass, restartGame }: TPlayerConstructor) {
		this.app = app;
		this.platformsClass = platformsClass;
		this.position = position;

		this.updateWorld = updateWorld;
		this.restartGame = restartGame;
	}

	init() {
		this.view.position.set(this.position.x, this.position.y);
		this.view.label = 'player';

		this.mapSprites.set('playerSpriteRunLeft', getSprite({ key: 'playerSpriteRunLeft', ...SETTING_PLAYER_RUN }));
		this.mapSprites.set('playerSpriteRunRight', getSprite({ key: 'playerSpriteRunRight', ...SETTING_PLAYER_RUN }));
		this.mapSprites.set('playerSpriteStandLeft', getSprite({ key: 'playerSpriteStandLeft', ...SETTING_PLAYER_STAND }));
		this.mapSprites.set(
			'playerSpriteStandRight',
			getSprite({ key: 'playerSpriteStandRight', ...SETTING_PLAYER_STAND }),
		);
		this.draw('playerSpriteStandRight');

		window.addEventListener('keydown', this.handleKeyDown);
		window.addEventListener('keyup', this.handleKeyUp);
	}

	// движение

	private handleKeyDown = (e: KeyboardEvent) => {
		this.move(e, false);
	};

	private handleKeyUp = (e: KeyboardEvent) => {
		this.move(e, true);
	};

	private move = ({ code }: KeyboardEvent, isKeyUp: boolean) => {
		if (this.isWin) {
			return this.keys.clear();
		}

		if (isKeyUp) {
			this.keys.delete(code);
		} else {
			this.keys.add(code);
		}

		if (this.keys.has('KeyW') && this.countJump < AVAILABLE_JUMP) {
			this.countJump += 1;
			this.velocity.y = MAX_HEIGHT_JUMP;
		}

		this.updateHorizontalVelocity();
		this.changeAnimation();
	};

	private updateHorizontalVelocity() {
		const left = this.keys.has('KeyA');
		const right = this.keys.has('KeyD');

		if (left && !right) {
			this.velocity.x = -SPEED_X;
			return;
		}

		if (right && !left) {
			this.velocity.x = SPEED_X;
			return;
		}

		this.velocity.x = 0;
	}

	update() {
		const prevY = this.view.y;
		const prevBottom = prevY + this.view.height;
		const nextX = this.view.x + this.velocity.x;
		const leftScreenEdge = this.app.screen.x + START_BACK_SCROLL;
		const rightScrollEdge = this.app.screen.width / 2;

		if (!this.isWin) {
			if (nextX >= rightScrollEdge && this.velocity.x > 0) {
				this.view.x = rightScrollEdge;
				this.updateWorld(-SPEED_X);
			} else if (nextX <= leftScreenEdge && this.velocity.x < 0) {
				this.view.x = leftScreenEdge;
				this.updateWorld(SPEED_X);
			} else {
				this.view.x = nextX;
			}
		}

		this.view.y += this.velocity.y;

		const nextBottom = this.view.y + this.view.height;

		if (this.countJump <= AVAILABLE_JUMP && this.velocity.y < 100) {
			this.velocity.y += this.gravity;
		}

		for (const platform of this.platformsClass) {
			const playerLeft = this.view.x;
			const playerRight = this.view.x + this.view.width;

			const platformLeft = platform.view.x;
			const platformRight = platform.view.x + platform.view.width;

			const hasHorizontalCollision = playerRight > platformLeft && playerLeft < platformRight;

			const wasAbovePlatform = prevBottom <= platform.view.y;
			const isNowOnOrBelowPlatform = nextBottom >= platform.view.y;
			const isFalling = this.velocity.y >= 0;

			if (hasHorizontalCollision && wasAbovePlatform && isNowOnOrBelowPlatform && isFalling) {
				this.view.y = platform.view.y - this.view.height;
				this.velocity.y = 0;
				this.countJump = 0;
				break;
			}
		}

		const bottom = this.app.screen.height - this.view.height;

		if (this.view.y > bottom) {
			this.countJump = 0;

			this.restartGame('lose');
		}

		if (this.isWin) {
			this.settingAnimation.direction = 'right';
			this.settingAnimation.state = 'run';
			this.selectAnimation();

			if (!this.winTween) {
				this.winTween = new Tween(this.view)
					.to({ x: this.view.x + 1000 }, 3000)
					.start()
					.onComplete(() => this.restartGame('win'));
			}

			this.winTween.update();
		}
	}

	// анимации
	private draw(variant: TVariantAnimPlayer) {
		if (this.sprite && this.sprite.label === variant) {
			return;
		}

		if (this.mapSprites.size > 0) {
			for (const sprite of this.mapSprites) this.view.removeChild(sprite[1]);
		}

		this.sprite = this.mapSprites.get(variant) || null;

		if (!this.sprite) throw new Error('empty sprite for class player');

		if (this.sprite) {
			this.sprite.label = variant;
			this.sprite.play();

			this.view.addChild(this.sprite);
		}
	}

	private selectAnimation() {
		if (this.settingAnimation.state === 'idle' && this.settingAnimation.direction === 'right') {
			this.draw('playerSpriteStandRight');
		}
		if (this.settingAnimation.state === 'idle' && this.settingAnimation.direction === 'left') {
			this.draw('playerSpriteStandLeft');
		}

		if (this.settingAnimation.state === 'run' && this.settingAnimation.direction === 'right') {
			this.draw('playerSpriteRunRight');
		}
		if (this.settingAnimation.state === 'run' && this.settingAnimation.direction === 'left') {
			this.draw('playerSpriteRunLeft');
		}
	}

	private changeAnimation() {
		const left = this.keys.has('KeyA');
		const right = this.keys.has('KeyD');

		if (right && !left) {
			this.settingAnimation.direction = 'right';
			this.settingAnimation.state = 'run';
		}

		if (left && !right) {
			this.settingAnimation.direction = 'left';
			this.settingAnimation.state = 'run';
		}

		if (!left && !right) {
			this.settingAnimation.state = 'idle';
		}

		this.selectAnimation();
	}

	set setIsWin(value: typeof this.isWin) {
		this.isWin = value;
	}

	// прочее
	restart() {
		this.keys.clear();
		this.view.position.set(0, this.app.screen.height - SIZE_PLAYER.h - getTexture('platform').height);
		this.settingAnimation.direction = 'right';
		this.settingAnimation.state = 'idle';
		this.velocity = { x: 0, y: 3 };
		this.changeAnimation();

		this.winTween = null;
	}

	destroy() {
		window.removeEventListener('keydown', this.handleKeyDown);
		window.removeEventListener('keyup', this.handleKeyUp);
		this.winTween?.stop();
		this.winTween = null;
		this.view.destroy({ children: true });
	}
}
