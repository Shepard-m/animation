import type { Container } from 'pixi.js';

export interface Entity<UP> {
	view: Container;
	update(params: UP): void;
	destroy?(): void;
}
