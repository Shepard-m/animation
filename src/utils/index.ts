import { arrayColor } from '../constants';

type getDistance = <T extends number>(x1: T, y1: T, x2: T, y2: T) => number;

export const randomColor = () => arrayColor[Math.floor(Math.random() * arrayColor.length)];

export const randomIntFromRange = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1) + min);

export const getDistance: getDistance = (x1, y1, x2, y2) => {
	let xDistance = x2 - x1;
	let yDistance = y2 - y1;

	return Math.sqrt(Math.pow(xDistance, 2) + Math.pow(yDistance, 2));
};

type Velocity = {
	x: number;
	y: number;
};

export function rotate(velocity: Velocity, angle: number) {
	const rotatedVelocities = {
		x: velocity.x * Math.cos(angle) - velocity.y * Math.sin(angle),
		y: velocity.x * Math.sin(angle) + velocity.y * Math.cos(angle),
	};

	return rotatedVelocities;
}

type Particle = {
	velocity: Velocity;
	x: number;
	y: number;
	mass: number;
};

export function resolveCollision(particle: Particle, otherParticle: Particle) {
	const xVelocityDiff = particle.velocity.x - otherParticle.velocity.x;
	const yVelocityDiff = particle.velocity.y - otherParticle.velocity.y;

	const xDist = otherParticle.x - particle.x;
	const yDist = otherParticle.y - particle.y;

	// Предотвращение случайного наложения частиц друг на друга
	if (xVelocityDiff * xDist + yVelocityDiff * yDist >= 0) {
		// Угол захвата между двумя сталкивающимися частицами
		const angle = -Math.atan2(otherParticle.y - particle.y, otherParticle.x - particle.x);

		const m1 = particle.mass;
		const m2 = otherParticle.mass;

		// Скорость перед уравнением
		const u1 = rotate(particle.velocity, angle);
		const u2 = rotate(otherParticle.velocity, angle);

		// Уравнение скорости после одномерного столкновения
		const v1 = { x: (u1.x * (m1 - m2)) / (m1 + m2) + (u2.x * 2 * m2) / (m1 + m2), y: u1.y };
		const v2 = { x: (u2.x * (m1 - m2)) / (m1 + m2) + (u1.x * 2 * m2) / (m1 + m2), y: u2.y };

		// Конечная скорость после возвращения оси вращения в исходное положение
		const vFinal1 = rotate(v1, -angle);
		const vFinal2 = rotate(v2, -angle);

		// Swap particle velocities for realistic bounce effect
		particle.velocity.x = vFinal1.x;
		particle.velocity.y = vFinal1.y;

		otherParticle.velocity.x = vFinal2.x;
		otherParticle.velocity.y = vFinal2.y;
	}
}
