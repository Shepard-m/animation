import {
	AnimatedSprite,
	Application,
	Assets,
	Container,
	Sprite,
	type ContainerChild,
	type Renderer,
	Texture,
	Rectangle,
	FederatedPointerEvent,
	Ticker,
	type ProgressCallback,
} from 'pixi.js';
import { aliasParts, type TAliasParts } from './assetsMap';
import { loadTankTextures } from '../../utils/assets';

type TankTextures = Record<TAliasParts, Texture>;

type CreateSprite = (params: {
	texture: Texture;
	position?: { x: number; y: number };
	anchor?: { x: number; y: number };
}) => Sprite;
const createSprite: CreateSprite = ({ texture, position = { x: 0, y: 0 }, anchor = { x: 0.5, y: 0.5 } }) => {
	const textures = new Sprite(texture);

	textures.position.copyFrom(position);
	textures.anchor.copyFrom(anchor);

	return textures;
};

const getClosestAngle = (current: number, target: number) => {
	const fullCircle = Math.PI * 2;
	let diff = (target - current) % fullCircle;

	if (diff > Math.PI) {
		diff -= fullCircle;
	}

	if (diff < -Math.PI) {
		diff += fullCircle;
	}

	return current + diff;
};

const bulletStartPosition = { x: 130, y: 29 };
const barrelEndX = 190;
const bulletSpeed = 700;

export class Tank {
	app: Application<Renderer>;
	private container: HTMLElement;

	private textures: TankTextures | null;
	private tracksLeft: AnimatedSprite | null;
	private tracksRight: AnimatedSprite | null;
	private hullSprite: Sprite | null;
	private gunRightSprite: Sprite | null;
	private gunLeftSprite: Sprite | null;
	private spriteBullet: Sprite | null;

	tank: Container<ContainerChild>;
	private towerContainer: Container<ContainerChild>;
	private bodyContainer: Container<ContainerChild>;

	private keys: Set<string>;
	private position: { x: number; y: number };
	private moveSpeed: number;
	private updateMovementTicker: ((ticker: Ticker) => void) | null;

	constructor(settings: { container?: HTMLElement } = {}) {
		this.app = new Application();
		this.container = settings.container || document.body;

		this.textures = null;
		this.tracksLeft = null;
		this.tracksRight = null;
		this.hullSprite = null;
		this.gunRightSprite = null;
		this.gunLeftSprite = null;
		this.spriteBullet = null;

		this.tank = new Container();
		this.towerContainer = new Container();
		this.bodyContainer = new Container();

		this.keys = new Set();
		this.position = { x: 0, y: 0 };
		this.moveSpeed = 220;
		this.updateMovementTicker = null;
	}

	async init(onLoadProgress?: ProgressCallback) {
		await this.app.init({ background: '#2c2c2c', resizeTo: this.container });

		this.container.appendChild(this.app.canvas);

		await loadTankTextures(onLoadProgress);
		this.textures = Object.fromEntries(aliasParts.map((alias) => [alias, Assets.get<Texture>(alias)])) as TankTextures;

		this.position = { x: this.app.screen.width / 2, y: this.app.screen.height / 2 };
		this.initTank();
	}

	private getLoadedTextures() {
		if (!this.textures) {
			throw new Error('Textures are not loaded yet');
		}

		return this.textures;
	}

	private async initTank() {
		this.centerTank();

		window.addEventListener('resize', this.centerTank);
		this.app.stage.addChild(this.tank);

		this.body();
		this.tower();

		this.app.stage.on('mousemove', this.updateTower);
		this.app.stage.on('mousedown', this.shoot);
		this.app.stage.eventMode = 'static';
		this.app.stage.hitArea = new Rectangle(0, 0, window.innerWidth, window.innerHeight);

		window.addEventListener('keydown', this.handleKeyDown);
		window.addEventListener('keyup', this.handleKeyUp);

		this.updateMovementTicker = (ticker) => {
			this.updateMovement(ticker.deltaMS / 1000);
		};
		this.app.ticker.add(this.updateMovementTicker);
	}

	private centerTank = () => {
		this.position = { x: this.app.screen.width / 2, y: this.app.screen.height / 2 };
		this.tank.position.set(this.position.x, this.position.y);
	};

	// основные части
	body() {
		const textures = this.getLoadedTextures();

		this.tank.addChild(this.bodyContainer);

		this.tracksLeft = this.tracks({ positionY: -80 });
		this.tracksRight = this.tracks({ positionY: 80 });
		this.bodyContainer.addChild(this.tracksLeft);
		this.bodyContainer.addChild(this.tracksRight);

		this.hullSprite = createSprite({ texture: textures.HeavyHullB, anchor: { x: 0.5, y: 0.5 } });
		this.bodyContainer.addChild(this.hullSprite);
	}

	tracks({ positionY }: { positionY: number }) {
		const textures = this.getLoadedTextures();

		const track = new AnimatedSprite([textures.TrackСFrame1, textures.TrackСFrame2]);
		track.anchor.set(0.5);
		track.position.set(0, positionY);

		track.animationSpeed = 0.25;
		track.loop = true;

		return track;
	}

	tower() {
		const textures = this.getLoadedTextures();

		this.tank.addChild(this.towerContainer);

		this.spriteBullet = new Sprite(textures.LightShell);
		this.spriteBullet.position.copyFrom(bulletStartPosition);
		this.spriteBullet.anchor.set(0.5);
		this.towerContainer.addChild(this.spriteBullet);

		this.gunLeftSprite = createSprite({
			texture: textures.HeavyGunB,
			position: { x: 140, y: -27 },
		});
		this.gunRightSprite = createSprite({
			texture: textures.HeavyGunB,
			position: { x: 160, y: 29 },
		});
		this.towerContainer.addChild(this.gunLeftSprite);
		this.towerContainer.addChild(this.gunRightSprite);

		this.towerContainer.addChild(
			createSprite({
				texture: textures.GunConnectorD,
				position: { x: 80, y: 0 },
			}),
		);
		this.towerContainer.addChild(
			createSprite({
				texture: textures.HeavyTowerB,
			}),
		);
	}

	// интерактивность

	startTracks() {
		if (!this.tracksLeft || !this.tracksRight) return;

		this.tracksLeft.play();
		this.tracksRight.play();
	}
	stopTracks() {
		if (!this.tracksLeft || !this.tracksRight) return;

		this.tracksLeft.stop();
		this.tracksRight.stop();
	}

	private handleKeyDown = (e: KeyboardEvent) => {
		if (!this.isMovementKey(e.code)) return;

		this.keys.add(e.code);
		e.preventDefault();
	};

	private handleKeyUp = (e: KeyboardEvent) => {
		if (!this.isMovementKey(e.code)) return;

		this.keys.delete(e.code);
		e.preventDefault();
	};

	private isMovementKey(code: string) {
		return code === 'KeyW' || code === 'KeyA' || code === 'KeyS' || code === 'KeyD';
	}

	private updateMovement(dt: number) {
		let moveX = 0;
		let moveY = 0;

		if (this.keys.has('KeyW')) {
			moveY -= 1;
		}
		if (this.keys.has('KeyS')) {
			moveY += 1;
		}
		if (this.keys.has('KeyA')) {
			moveX -= 1;
		}
		if (this.keys.has('KeyD')) {
			moveX += 1;
		}

		if (moveX === 0 && moveY === 0) {
			this.stopTracks();
			return;
		}

		const length = Math.hypot(moveX, moveY);
		const directionX = moveX / length;
		const directionY = moveY / length;

		const halfWidth = this.tank.width / 2;
		const halfHeight = this.tank.height / 2;

		this.position.x = Math.min(
			Math.max(this.position.x + directionX * this.moveSpeed * dt, halfWidth),
			this.app.screen.width - halfWidth,
		);
		this.position.y = Math.min(
			Math.max(this.position.y + directionY * this.moveSpeed * dt, halfHeight),
			this.app.screen.height - halfHeight,
		);

		this.tank.position.set(this.position.x, this.position.y);

		const angle = Math.atan2(directionY, directionX);
		const targetRotation = getClosestAngle(this.bodyContainer.rotation, angle);

		const turnSpeed = 4;
		this.bodyContainer.rotation += (targetRotation - this.bodyContainer.rotation) * turnSpeed * dt;

		this.startTracks();
	}

	private updateTower = (e: FederatedPointerEvent) => {
		const { x, y } = e.getLocalPosition(this.tank);

		const angel = Math.atan2(y, x);
		const rotation = getClosestAngle(this.towerContainer.rotation, angel);

		const turnSpeed = 8;
		this.towerContainer.rotation +=
			((rotation - this.towerContainer.rotation) * turnSpeed * this.app.ticker.deltaMS) / 1000;

		// console.log(rotation);
	};

	private shoot = () => {
		const textures = this.getLoadedTextures();

		const bullet = new Sprite(textures.LightShell);
		bullet.anchor.set(0.5);

		bullet.position.copyFrom(bulletStartPosition);
		this.towerContainer.addChildAt(bullet, 0);

		let detached = false;
		let angle = 0;

		const move = (ticker: Ticker) => {
			const dt = ticker.deltaMS / 1000;

			if (!detached) {
				bullet.x += bulletSpeed * dt;

				if (bullet.x < barrelEndX) return;

				const globalPosition = bullet.getGlobalPosition();

				const start = this.towerContainer.toGlobal({ x: bullet.x, y: bullet.y });
				const front = this.towerContainer.toGlobal({ x: bullet.x + 100, y: bullet.y });

				angle = Math.atan2(front.y - start.y, front.x - start.x);

				this.towerContainer.removeChild(bullet);
				this.app.stage.addChild(bullet);

				bullet.position.set(globalPosition.x, globalPosition.y);
				bullet.rotation = angle;

				detached = true;
			}

			bullet.x += Math.cos(angle) * bulletSpeed * dt;
			bullet.y += Math.sin(angle) * bulletSpeed * dt;

			const isOutside =
				bullet.x < -bullet.width ||
				bullet.x > this.app.screen.width + bullet.width ||
				bullet.y < -bullet.height ||
				bullet.y > this.app.screen.height + bullet.height;

			if (isOutside) {
				this.app.ticker.remove(move);
				bullet.destroy();
			}
		};

		this.app.ticker.add(move);
	};

	get view() {
		return this.tank;
	}

	get getTowerDirection() {
		return this.towerContainer;
	}
	set towerDirection(value: number) {
		this.towerContainer.rotation = value;
	}

	get bodyDirection() {
		return this.bodyContainer.rotation;
	}
	set bodyDirection(value: number) {
		this.bodyContainer.rotation = value;
	}

	destroy() {
		window.removeEventListener('resize', this.centerTank);
		window.removeEventListener('keydown', this.handleKeyDown);
		window.removeEventListener('keyup', this.handleKeyUp);

		this.app.stage.off('mousemove', this.updateTower);
		this.app.stage.off('mousedown', this.shoot);

		if (this.updateMovementTicker) {
			this.app.ticker.remove(this.updateMovementTicker);
			this.updateMovementTicker = null;
		}

		this.app.destroy(true);
	}
}
