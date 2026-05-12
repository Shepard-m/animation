import { getDistance, randomColor, randomIntFromRange } from '../utils';

const radiusMouseCircle = 30;

export const collisionDetection = (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement) => {
	const mouse = {
		x: radiusMouseCircle,
		y: radiusMouseCircle,
	};

	type CircleElement = {
		radius: number;
		x: number;
		y: number;
		isControlMouse: boolean;
		style: string;
	};

	const listElement = [
		{
			radius: 100,
			x: randomIntFromRange(100, canvas.width - 100),
			y: randomIntFromRange(100, canvas.height - 100),
			isControlMouse: false,
			style: 'black',
		},
		{
			radius: 30,
			x: randomIntFromRange(30, canvas.width - 30),
			y: randomIntFromRange(30, canvas.height - 30),
			isControlMouse: true,
			style: randomColor(),
		},
	] satisfies CircleElement[];

	class Circle {
		x: number;
		y: number;
		radius: number;
		style: string;
		isControlMouse: boolean;

		constructor(settings: CircleElement) {
			const { x, y, radius, isControlMouse } = settings;

			this.style = randomColor();
			this.x = x;
			this.y = y;
			this.radius = radius;
			this.isControlMouse = isControlMouse;
		}

		updated() {
			this.draw();
		}

		draw() {
			if (this.isControlMouse) {
				this.x = mouse.x;
				this.y = mouse.y;
			}

			ctx.beginPath();
			ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
			ctx.fillStyle = this.style;
			ctx.fill();
		}
	}

	const circle1 = new Circle(listElement[0]);
	const circle2 = new Circle(listElement[1]);
	let copyRAF: number | null = null;

	const animation = () => {
		copyRAF = requestAnimationFrame(animation);
		ctx.clearRect(0, 0, canvas.width, canvas.height);

		circle1.updated();
		circle2.updated();

		const distance = getDistance(circle1.x, circle1.y, circle2.x, circle2.y);

		if (distance < circle1.radius + circle2.radius) {
			circle1.style = 'red';
		} else {
			circle1.style = listElement[0].style;
		}
	};

	animation();

	const handleMouseMove = (e: MouseEvent) => {
		mouse.x = e.clientX;
		mouse.y = e.clientY;
	};

	canvas.addEventListener('mousemove', handleMouseMove);

	return () => {
		if (copyRAF) {
			cancelAnimationFrame(copyRAF);
		}

		canvas.removeEventListener('mousemove', handleMouseMove);
		ctx.clearRect(0, 0, canvas.width, canvas.height);
	};
};
