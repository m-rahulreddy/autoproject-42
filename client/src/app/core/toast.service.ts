import { Injectable } from '@angular/core';

export type ToastType = 'success' | 'error' | 'info';
export interface Toast { id: number; type: ToastType; message: string; }

@Injectable({ providedIn: 'root' })
export class ToastService {
  toasts: Toast[] = [];
  private id = 1;

  show(message: string, type: ToastType = 'info', timeout = 2500) {
    const t = { id: this.id++, type, message };
    this.toasts.push(t);
    if (timeout) setTimeout(() => this.dismiss(t.id), timeout);
  }
  success(msg: string, timeout = 2500) { this.show(msg, 'success', timeout); }
  error(msg: string, timeout = 3500) { this.show(msg, 'error', timeout); }
  info(msg: string, timeout = 2500) { this.show(msg, 'info', timeout); }
  dismiss(id: number) { this.toasts = this.toasts.filter(x => x.id !== id); }
}
