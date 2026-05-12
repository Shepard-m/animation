import { randomColor, randomIntFromRange } from '../utils';

type Circle = {
	radius: number;

	speed: number;
};

const countCircle = 800;
const gravity = 1;
const friction = 0.9;
const frictionX = 0.3;

export const initGravityAnimation = (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement) => {
	const circle = (settings: Circle) => {
		const style = randomColor();
		let radius = settings.radius;
		let x = randomIntFromRange(radius, canvas.width - radius);
		let y = randomIntFromRange(radius, canvas.height - radius);
		let dy = 1;
		let dx = randomIntFromRange(-2, 2);

		return () => {
			ctx.beginPath();
			ctx.arc(x, y, radius, 0, Math.PI * 2);
			ctx.fillStyle = style;
			ctx.fill();

			if (y > canvas.height - dy - settings.radius) {
				dy = -dy * friction;
			} else {
				dy += gravity;
			}

			if (x > canvas.width - dx - settings.radius || x - radius <= 0) {
				dx = -dx * frictionX;
			}

			x += dx;
			y += dy;
		};
	};

	let circles = Array.from({ length: countCircle }, () => circle({ radius: 30, speed: 3 }));
	let copyRAF: number | null = null;

	const animation = () => {
		copyRAF = requestAnimationFrame(animation);

		ctx.clearRect(0, 0, canvas.width, canvas.height);

		circles.forEach((draw) => draw());
	};

	animation();

	const handleClick = () => {
		circles = [];
		circles = Array.from({ length: countCircle }, () => circle({ radius: 30, speed: 3 }));

		ctx.clearRect(0, 0, canvas.width, canvas.height);
		circles.forEach((draw) => draw());
	};

	window.addEventListener('click', handleClick);

	return () => {
		if (copyRAF) {
			cancelAnimationFrame(copyRAF);
		}

		window.removeEventListener('click', handleClick);
		ctx.clearRect(0, 0, canvas.width, canvas.height);
	};
};
