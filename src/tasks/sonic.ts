import type { PropsCanvas } from '../main';
import Img from '../assets/sonic/sonic1.png';

const sonicPositions = 23 as const;

export class Sonic {
	private c: CanvasRenderingContext2D;
	private canvas: HTMLCanvasElement;
	private sprite = new Image();
	private spriteWidth = 0;
	private spriteHeight = 0;
	private spriteFrame = 1;
	private animationFrameId: number | null = null;
	private intervalId: number | null = null;

	constructor(setting: PropsCanvas) {
		this.c = setting.ctx;
		this.canvas = setting.canvas;

		this.sprite.src = Img;
		this.sprite.onload = () => {
			this.spriteWidth = this.sprite.width / sonicPositions;
			this.spriteHeight = this.sprite.height;
		};
	}

	anim() {
		this.intervalId = window.setInterval(() => {
			if (this.spriteFrame < sonicPositions) {
				this.spriteFrame += 1;
			} else {
				this.spriteFrame = 0;
			}
		}, 50);
	}
	render() {
		if (!this.sprite.complete) return;

		this.c.clearRect(0, 0, this.canvas.width, this.canvas.height);
		this.c.drawImage(
			this.sprite,
			this.spriteFrame * this.spriteWidth,
			0,
			this.spriteWidth,
			this.spriteHeight,
			(this.canvas.width - this.spriteWidth) / 2,
			(this.canvas.height - this.spriteHeight) / 2,
			200,
			200,
		);
	}
	run() {
		this.animationFrameId = requestAnimationFrame(() => {
			this.render();

			this.run();
		});
	}
	start() {
		this.run();
		this.anim();
	}
	stop() {
		if (this.animationFrameId) {
			cancelAnimationFrame(this.animationFrameId);
			this.animationFrameId = null;
		}

		if (this.intervalId) {
			clearInterval(this.intervalId);
			this.intervalId = null;
		}

		this.c.clearRect(0, 0, this.canvas.width, this.canvas.height);
	}
}
