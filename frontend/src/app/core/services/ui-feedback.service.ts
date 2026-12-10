import { Injectable, signal } from '@angular/core';

export type ToastType = 'success' | 'error' | 'info';

export interface ToastItem {
  id: number;
  message: string;
  type: ToastType;
}

export interface ConfirmOptions {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
}

interface ActiveConfirm extends ConfirmOptions {
  resolve: (result: boolean) => void;
}

@Injectable({ providedIn: 'root' })
export class UiFeedbackService {
  private nextId = 1;

  readonly toasts = signal<ToastItem[]>([]);
  readonly activeConfirm = signal<ActiveConfirm | null>(null);
  readonly upgradeModalFeature = signal<string | null>(null);

  openUpgradeModal(featureName?: string): void {
    this.upgradeModalFeature.set(featureName || 'este recurso');
  }

  closeUpgradeModal(): void {
    this.upgradeModalFeature.set(null);
  }

  success(message: string): void {
    this.showToast(message, 'success');
  }

  error(message: string): void {
    this.showToast(message, 'error');
  }

  info(message: string): void {
    this.showToast(message, 'info');
  }

  dismissToast(id: number): void {
    this.toasts.update((list) => list.filter((t) => t.id !== id));
  }

  confirm(options: ConfirmOptions): Promise<boolean> {
    return new Promise((resolve) => {
      this.activeConfirm.set({
        confirmLabel: 'Confirmar',
        cancelLabel: 'Cancelar',
        danger: false,
        ...options,
        resolve,
      });
    });
  }

  resolveConfirm(result: boolean): void {
    const current = this.activeConfirm();
    if (current) {
      current.resolve(result);
      this.activeConfirm.set(null);
    }
  }

  private showToast(message: string, type: ToastType): void {
    const id = this.nextId++;
    this.toasts.update((list) => [...list, { id, message, type }]);
    setTimeout(() => this.dismissToast(id), 3500);
  }
}
