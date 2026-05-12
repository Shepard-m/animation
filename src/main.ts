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
	{ value: 'collision-two', label: 'Collision detection two' },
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
				const tank = new Tank({ container: stage });
				await tank.init();
				console.log(runId, currentRunId);
				if (runId !== currentRunId) {
					tank.destroy();
					return;
				}

				cleanupActiveAnimation = () => tank.destroy();
				break;
			}
			case 'mario': {
				const gameMario = new GameMario({ container: stage });
				await gameMario.init();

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
