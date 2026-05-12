import { initCircleAnimation } from './tasks/circle-animation';
import { collisionDetectionTwo } from './tasks/collision-detection-two';
import { initGravityAnimation } from './tasks/gravity';
import { GameMario } from './tasks/mario-game';
import { Tank } from './tasks/tanks/pixi';

export type PropsCanvas = {
	ctx: CanvasRenderingContext2D;
	canvas: HTMLCanvasElement;
};

type Cleanup = () => void;
type CanvasAnimation = (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement) => Cleanup | void;
type AnimationKey = 'circle' | 'gravity' | 'collision-two' | 'tanks' | 'mario';

const animations: { value: AnimationKey; label: string }[] = [
	{ value: 'circle', label: 'Circle animation' },
	{ value: 'mario', label: 'Mario' },
	{ value: 'gravity', label: 'Gravity' },
	{ value: 'collision-two', label: 'Collision detection' },
	{ value: 'tanks', label: 'Tanks' },
];

const app = document.getElementById('app');

if (!app) {
	throw new Error('App container not found');
}

app.innerHTML = `
	<div class="animation-panel">
		<label class="animation-panel__label" for="animation-select">Animation</label>
		<select class="animation-panel__select" id="animation-select"></select>
	</div>
	<div class="animation-stage" id="animation-stage"></div>
`;

const select = document.getElementById('animation-select') as HTMLSelectElement | null;
const stage = document.getElementById('animation-stage') as HTMLDivElement | null;

if (!select || !stage) {
	throw new Error('Animation controls not found');
}

animations.forEach(({ value, label }) => {
	const option = document.createElement('option');
	option.value = value;
	option.textContent = label;
	select.appendChild(option);
});

let cleanupActiveAnimation: Cleanup | null = null;
let currentRunId = 0;

const resizeCanvas = (canvas: HTMLCanvasElement) => {
	canvas.width = stage.clientWidth || window.innerWidth;
	canvas.height = stage.clientHeight || window.innerHeight;
};

const createCanvas = () => {
	const canvas = document.createElement('canvas');
	const ctx = canvas.getContext('2d');

	if (!ctx) {
		throw new Error('Canvas context not found');
	}

	canvas.className = 'animation-canvas';
	stage.appendChild(canvas);
	resizeCanvas(canvas);

	return { canvas, ctx };
};

const clearStage = () => {
	stage.replaceChildren();
};

const createTextureLoader = (title: string) => {
	const loader = document.createElement('div');
	const progressBar = document.createElement('div');
	const percent = document.createElement('span');

	loader.className = 'texture-loader';
	progressBar.className = 'texture-loader__progress';
	percent.className = 'texture-loader__percent';

	loader.innerHTML = `
		<div class="texture-loader__content">
			<div class="texture-loader__title">${title}</div>
			<div class="texture-loader__track"></div>
		</div>
	`;

	const track = loader.querySelector('.texture-loader__track');
	track?.appendChild(progressBar);
	loader.querySelector('.texture-loader__content')?.appendChild(percent);

	stage.appendChild(loader);

	const update = (progress: number) => {
		const value = Math.round(Math.min(Math.max(progress, 0), 1) * 100);

		progressBar.style.width = `${value}%`;
		percent.textContent = `${value}%`;
	};

	update(0);

	return {
		update,
		destroy: () => loader.remove(),
	};
};

const stopActiveAnimation = () => {
	cleanupActiveAnimation?.();
	cleanupActiveAnimation = null;
	clearStage();
};

const startCanvasAnimation = (initAnimation: CanvasAnimation) => {
	const { canvas, ctx } = createCanvas();

	const handleResize = () => {
		resizeCanvas(canvas);
		ctx.clearRect(0, 0, canvas.width, canvas.height);
	};
	const animationCleanup = initAnimation(ctx, canvas);

	window.addEventListener('resize', handleResize);

	cleanupActiveAnimation = () => {
		animationCleanup?.();
		window.removeEventListener('resize', handleResize);
	};
};

const startAnimation = async (animation: AnimationKey) => {
	const runId = ++currentRunId;

	stopActiveAnimation();

	try {
		switch (animation) {
			case 'circle':
				startCanvasAnimation(initCircleAnimation);
				break;
			case 'gravity':
				startCanvasAnimation(initGravityAnimation);
				break;
			case 'collision-two':
				startCanvasAnimation(collisionDetectionTwo);
				break;
			case 'tanks': {
				const loader = createTextureLoader('Loading Tanks');
				const tank = new Tank({ container: stage });

				await tank.init(loader.update);
				loader.update(1);
				loader.destroy();

				if (runId !== currentRunId) {
					tank.destroy();
					return;
				}

				cleanupActiveAnimation = () => tank.destroy();
				break;
			}
			case 'mario': {
				const loader = createTextureLoader('Loading Mario');
				const gameMario = new GameMario({ container: stage });

				await gameMario.init(loader.update);
				loader.update(1);
				loader.destroy();

				if (runId !== currentRunId) {
					gameMario.destroy();
					return;
				}

				cleanupActiveAnimation = () => gameMario.destroy();
				break;
			}
		}
	} catch (error) {
		console.error(error);
		stage.textContent = 'Failed to start animation';
	}
};

select.addEventListener('change', () => {
	startAnimation(select.value as AnimationKey);
});

startAnimation(select.value as AnimationKey);
