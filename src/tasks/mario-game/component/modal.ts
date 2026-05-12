export type TWinModalOptions = {
	onRestart?: () => void;
	title?: string;
	buttonText?: string;
	message?: string;
};

export class WinModal {
	private dialog: HTMLDialogElement | null = null;
	private onRestartCallback?: () => void;

	constructor(options: TWinModalOptions = {}) {
		this.onRestartCallback = options.onRestart;
		this.createDialog(options);
	}

	private createDialog({
		title = 'Вы победили!',
		message = 'Поздравляем с победой!',
		buttonText = 'Начать заново',
	}: TWinModalOptions): void {
		this.dialog = document.createElement('dialog');
		this.dialog.className = 'win-dialog';
		this.dialog.setAttribute('aria-labelledby', 'win-dialog-title');

		this.dialog.innerHTML = `
			<div class="win-dialog__content">
				<div class="win-dialog__header">
					<h2 id="win-dialog-title" class="win-dialog__title">${title}</h2>
				</div>
				<div class="win-dialog__body">
					<p class="win-dialog__text">${message}</p>
				</div>
				<div class="win-dialog__footer">
					<button type="button" class="win-dialog__button" data-restart>
						${buttonText}
					</button>
				</div>
			</div>
		`;

		this.setupEventListeners();

		document.body.appendChild(this.dialog);
	}

	private setupEventListeners(): void {
		if (!this.dialog) return;

		const restartBtn = this.dialog.querySelector<HTMLButtonElement>('[data-restart]');
		restartBtn?.addEventListener('click', () => {
			this.close();
			this.onRestartCallback?.();
		});

		this.dialog.addEventListener('click', (e: MouseEvent) => {
			if (e.target === this.dialog) {
				this.close();
			}
		});

		this.dialog.addEventListener('close', () => {
			this.onRestartCallback?.();
		});
	}

	show(): void {
		this.dialog?.showModal();
	}

	close(): void {
		this.dialog?.close();
	}

	destroy(): void {
		this.close();
		this.dialog?.remove();
		this.dialog = null;
	}
}
