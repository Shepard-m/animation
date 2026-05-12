import {
	AnimatedSprite,
	Application,
	Container,
	Sprite,
	type ApplicationOptions,
	type ProgressCallback,
	type Renderer,
} from 'pixi.js';
import { Player } from './component/player';
import { Platform } from './component/platform';
import { createPositionPlatform, type TLevelPlatform } from './utils/constant';
import { getSprite, getTexture, type TAliasParts } from './utils/assets';
import { loadMarioTextures } from '../../utils/assets';
import { WinModal } from './component/modal';

type settingsInit = Partial<ApplicationOptions> | undefined;

export const SIZE_PLAYER = { w: 66, h: 150 };
export const POSITION_FLAG = { x: 200, y: 5 };

export class GameMario {
	private app: Application<Renderer>;
	private container: HTMLElement;
	private isWin = false;

	private settingsInit: settingsInit;
	private worldOffsetX: number;

	private playerClass: Player | null;
	private platformsClass: Platform[];
	private platformsPosition: TLevelPlatform[] | null;
	private winPlatform: TLevelPlatform | undefined | null = null;

	private wordTextures = new Map<TAliasParts, Sprite>();
	private flagSprite: AnimatedSprite | null = null;
	private updateTicker: (() => void) | null = null;

	constructor(settings: { container: HTMLElement; settingsInit?: settingsInit }) {
		this.container = settings.container;
		this.settingsInit = settings.settingsInit;

		this.app = new Application();
		this.playerClass = null;
		this.platformsClass = [];
		this.platformsPosition = [];

		this.worldOffsetX = 0;
	}

	init = async (onLoadProgress?: ProgressCallback) => {
		try {
			await this.app.init({
				background: this.settingsInit?.background || '#2c2c2c',
				resizeTo: this.settingsInit?.resizeTo || this.container,
			});
			this.container.appendChild(this.app.canvas);

			await loadMarioTextures(onLoadProgress);
			this.platformsPosition = createPositionPlatform(
				getTexture('platform'),
				getTexture('platformSmallTall'),
				this.app,
			);

			if (this.platformsPosition.length === 0) throw new Error('not platformsPosition in GameMario');

			this.createWordTexture('background');
			this.createWordTexture('hills', 20);

			this.platformsPosition.forEach((p) => {
				const platform = new Platform({ position: p, isSmallVariant: Boolean(p.isSmall) });
				platform.init();

				this.platformsClass.push(platform);
				this.app.stage.addChild(platform.view);
			});
			this.winPlatform = this.platformsPosition.find((p) => p.isWin);

			if (!this.winPlatform) throw new Error('Not winPlatform in platformsPosition');

			this.createFlag();

			this.playerClass = new Player({
				app: this.app,
				position: { x: 0, y: this.app.screen.height - SIZE_PLAYER.h - getTexture('platform').height },
				size: SIZE_PLAYER,
				updateWorld: this.updateWorld,
				platformsClass: this.platformsClass,
				restartGame: this.restartGame,
			});
			this.app.stage.addChild(this.playerClass.view);
			this.playerClass.init();
		} catch (error) {
			throw new Error(`Error init in GameMario: ${error}`);
		}

		this.updateTicker = () => {
			this.playerClass?.update();
		};
		this.app.ticker.add(this.updateTicker);
	};

	restartGame = (type: 'win' | 'lose') => {
		if (!this.playerClass) return;

		if (this.isWin && type) {
			const modal = new WinModal({
				onRestart: () => {
					if (!this.playerClass) return;

					this.worldOffsetX = 0;
					this.playerClass.restart();

					this.updateWorld();
					this.isWin = false;
					this.playerClass.setIsWin = false;

					modal.destroy();
				},
			});

			modal.show();
		}

		if (type === 'lose') {
			this.worldOffsetX = 0;
			this.playerClass.restart();

			this.updateWorld();
			this.isWin = false;
			this.playerClass.setIsWin = false;
		}
	};

	private updateWorld = (deltaX: number = 0) => {
		if (!this.playerClass || !this.flagSprite) return;

		this.worldOffsetX += deltaX;
		this.worldOffsetX = Math.min(this.worldOffsetX, 0);

		const hills = this.wordTextures.get('hills');
		if (hills) {
			hills.x = this.worldOffsetX / 2;
		}

		if (this.flagSprite && this.winPlatform) {
			this.flagSprite.x = this.winPlatform.x + POSITION_FLAG.x + this.worldOffsetX;
		}

		this.platformsClass.forEach((p) => {
			p.update(this.worldOffsetX);
		});

		this.winGame();
	};

	private createWordTexture = (key: TAliasParts, y: number = 0) => {
		let sprite = new Sprite(getTexture(key));
		sprite.y = this.app.screen.height - sprite.height + y;
		this.wordTextures.set(key, sprite);

		this.app.stage.addChild(sprite);
	};

	private createFlag = () => {
		const container = new Container();
		this.flagSprite = getSprite({ key: 'flagSprite', framesCount: 5, widthForCanvas: 100, heightForCanvas: 120 });

		if (!this.flagSprite || !this.platformsPosition || !this.winPlatform) return;

		this.flagSprite.anchor.x = 0.5;
		this.flagSprite.x = this.winPlatform.x + POSITION_FLAG.x;
		this.flagSprite.y = this.winPlatform.y + POSITION_FLAG.y - this.flagSprite.height;

		container.addChild(this.flagSprite);
		this.app.stage.addChild(container);
	};

	private winGame() {
		if (!this.playerClass || !this.flagSprite) return;

		if (this.playerClass.view.x >= this.flagSprite.x) {
			this.isWin = true;
			this.playerClass.setIsWin = this.isWin;

			this.flagSprite.scale.x = -2;
			this.flagSprite.anchor.x = 0;

			return;
		}
	}

	destroy() {
		if (this.updateTicker) {
			this.app.ticker.remove(this.updateTicker);
			this.updateTicker = null;
		}

		this.playerClass?.destroy();
		this.playerClass = null;
		this.platformsClass = [];
		this.wordTextures.clear();
		this.flagSprite = null;

		this.app.destroy(true);
	}
}
