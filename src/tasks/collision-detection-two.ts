import { getDistance, randomColor, randomIntFromRange, resolveCollision } from '../utils';

type TMouse = {
	x: number | null;
	y: number | null;
};

const radiusCircle = 30;
const countCircle = 100;

export const collisionDetectionTwo = (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement) => {
	const mouse: TMouse = {
		x: null,
		y: null,
	};

	type CircleElement = {
		radius: number;
		x: number;
		y: number;
	};

	class Circle {
		x: number;
		y: number;
		radius: number;
		style: string;
		opacityFill = 0;

		angel = Math.random() * Math.PI;
		speed = randomIntFromRange(1, 2);
		mass = 1;
		velocity = {
			x: Math.cos(this.angel) * this.speed,
			y: Math.abs(Math.sin(this.angel) * this.speed),
		};

		constructor(settings: CircleElement) {
			const { x, y, radius } = settings;

			this.style = randomColor();
			this.x = x;
			this.y = y;
			this.radius = radius;
		}

		updated(particles: Circle[]) {
			this.draw();

			for (let i = 0; i < particles.length; i++) {
				if (this === particles[i]) continue;

				for (let j = 0; j < particles.length; j++) {
					if (getDistance(this.x, this.y, particles[j].x, particles[j].y) - this.radius * 2 < 0) {
						resolveCollision(this, particles[j]);
					}
				}
			}

			if (this.x + this.radius > canvas.width || this.x - this.radius <= 0) {
				this.velocity.x = -this.velocity.x;
			}

			if (this.y + this.radius > canvas.height || this.y - this.radius <= 0) {
				this.velocity.y = -this.velocity.y;
			}

			this.x += this.velocity.x;
			this.y += this.velocity.y;

			if (mouse.x !== null && mouse.y !== null) {
				if (getDistance(mouse.x, mouse.y, this.x, this.y) < this.radius * 5 && this.opacityFill < 0.2) {
					this.opacityFill += 0.02;
				} else if (this.opacityFill > 0) {
					this.opacityFill -= 0.02;

					this.opacityFill = Math.max(0, this.opacityFill);
				}
			}
		}

		draw() {
			ctx.beginPath();
			ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
			ctx.save();
			ctx.globalAlpha = this.opacityFill;
			ctx.fillStyle = this.style;
			ctx.fill();
			ctx.restore();
			ctx.strokeStyle = this.style;
			ctx.stroke();
		}
	}

	let particles: Circle[] = [];

	for (let i = 0; i < countCircle; i++) {
		const radius = radiusCircle;
		let x = randomIntFromRange(radius, canvas.width - radius);
		let y = randomIntFromRange(radius, canvas.height - radius);

		if (i !== 0) {
			for (let j = 0; j < particles.length; j++) {
				if (getDistance(x, y, particles[j].x, particles[j].y) - radius * 2 < 0) {
					x = randomIntFromRange(radius, canvas.width - radius);
					y = randomIntFromRange(radius, canvas.height - radius);
					j = -1;
				}
			}
		}

		particles.push(new Circle({ radius, x, y }));
	}
	let copyRAF: number | null = null;

	const animation = () => {
		copyRAF = requestAnimationFrame(animation);
		ctx.clearRect(0, 0, canvas.width, canvas.height);

		particles.map((item) => item.updated(particles));
	};

	animation();

	const getCanvasPoint = (canvas: HTMLCanvasElement, e: PointerEvent) => {
		const rect = canvas.getBoundingClientRect();

		const scaleX = canvas.width / rect.width;
		const scaleY = canvas.height / rect.height;

		return {
			x: (e.clientX - rect.left) * scaleX,
			y: (e.clientY - rect.top) * scaleY,
		};
	};

	const handlePointerMove = (e: PointerEvent) => {
		const point = getCanvasPoint(canvas, e);

		mouse.x = point.x;
		mouse.y = point.y;
	};

	canvas.addEventListener('pointermove', handlePointerMove);

	return () => {
		if (copyRAF) {
			cancelAnimationFrame(copyRAF);
		}

		canvas.removeEventListener('pointermove', handlePointerMove);
		ctx.clearRect(0, 0, canvas.width, canvas.height);
	};
};
