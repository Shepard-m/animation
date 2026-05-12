import { randomColor } from '../utils';

type TMouse = {
	x: number | null;
	y: number | null;
};

type Circle = {
	radius: number;
	minRadius: number;
	speed: number;
	minSpeed: number;
};

export const drawFigure = (ctx: CanvasRenderingContext2D) => {
	ctx.beginPath();
	ctx.moveTo(100, 100);

	ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
	ctx.fillRect(0, 0, 200, 200);

	ctx.fillStyle = 'rgba(0, 255, 0, 0.5)';
	ctx.fillRect(250, 0, 200, 200);

	ctx.fillStyle = 'rgba(0, 0, 255, 0.5)';
	ctx.fillRect(125, 250, 200, 200);
	ctx.save();

	ctx.restore();
	ctx.fillRect(400, 400, 150, 150);

	ctx.fill();

	ctx.beginPath();
	ctx.moveTo(100, 500);
	ctx.lineTo(100, 500);
	ctx.lineTo(100, 700);
	ctx.lineTo(200, 500);
	ctx.lineTo(200, 700);
	ctx.strokeStyle = 'red';
	ctx.stroke();

	ctx.beginPath();
	ctx.lineTo(100, 500);
	ctx.lineTo(200, 500);
	ctx.stroke();
};

export const initCircleAnimation = (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement) => {
	const mouse: TMouse = {
		x: null,
		y: null,
	};

	const circle = (settings: Circle) => {
		const angle = Math.random() * Math.PI;
		const style = randomColor();
		const speed = settings.minSpeed + Math.random() * (settings.speed - settings.minSpeed);

		let radius = Math.random() * settings.radius + settings.minRadius;
		const initRadius = radius;
		let x = Math.random() * (canvas.width - radius * 2) + radius;
		let y = Math.random() * (canvas.height - radius * 2) + radius;
		let dx = Math.cos(angle) * speed;
		let dy = Math.abs(Math.sin(angle) * speed);

		return () => {
			ctx.beginPath();
			ctx.fillStyle = style;
			ctx.arc(x, y, radius, 0, Math.PI * 2);
			ctx.fill();

			if (x + radius >= canvas.width || x - radius <= 0) {
				dx = -dx;
			}

			if (y + radius >= canvas.height || y - radius <= 0) {
				dy = -dy;
			}

			if (mouse.x !== null && mouse.y !== null) {
				const dxMouse = mouse.x - x;
				const dyMouse = mouse.y - y;
				const radiusXIntersection = canvas.width / 10;
				const radiusYIntersection = canvas.height / 10;

				if (
					dxMouse < radiusXIntersection &&
					dyMouse < radiusXIntersection &&
					dxMouse > -radiusYIntersection &&
					dyMouse > -radiusYIntersection &&
					radius < 120
				) {
					radius += 1;
				} else if (radius > initRadius) {
					radius -= 1;
				}
			}

			x += dx;
			y += dy;
		};
	};

	const circles = Array.from({ length: 800 }, () => circle({ radius: 30, speed: 3, minSpeed: 2, minRadius: 1 }));
	let isStateAnimation: 'start' | 'pause' = 'start';
	let copyRAF: number | null = null;

	const animation = () => {
		copyRAF = requestAnimationFrame(animation);

		ctx.clearRect(0, 0, canvas.width, canvas.height);

		circles.forEach((draw) => draw());
	};

	animation();

	const handleClick = () => {
		if (isStateAnimation === 'start' && copyRAF) {
			isStateAnimation = 'pause';

			return cancelAnimationFrame(copyRAF);
		}

		isStateAnimation = 'start';
		requestAnimationFrame(animation);
	};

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

	window.addEventListener('click', handleClick);
	canvas.addEventListener('pointermove', handlePointerMove);

	return () => {
		if (copyRAF) {
			cancelAnimationFrame(copyRAF);
		}

		window.removeEventListener('click', handleClick);
		canvas.removeEventListener('pointermove', handlePointerMove);
		ctx.clearRect(0, 0, canvas.width, canvas.height);
	};
};
