import { Location } from '@angular/common';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-server-error',
  imports: [RouterLink],
  templateUrl: './server-error.html',
  styleUrl: './server-error.scss',
})
export class ServerError {
  private readonly location = inject(Location);
  private readonly router = inject(Router);
  private copyTimer = 0;

  readonly details = signal(readServerError(history.state?.error));
  readonly showDetails = signal(false);
  readonly copied = signal(false);

  toggleDetails(): void {
    this.showDetails.update((open) => !open);
  }

  constructor() {
    inject(DestroyRef).onDestroy(() => window.clearTimeout(this.copyTimer));
  }

  retry(): void {
    if (window.history.length > 1) {
      this.location.back();
      return;
    }

    void this.router.navigateByUrl('/store');
  }

  async copyDetails(): Promise<void> {
    const text = this.details();
    if (!text) {
      return;
    }

    try {
      await navigator.clipboard.writeText(text);
      this.copied.set(true);
      window.clearTimeout(this.copyTimer);
      this.copyTimer = window.setTimeout(() => this.copied.set(false), 1800);
    } catch {
      this.copied.set(false);
    }
  }
}

function readServerError(raw: unknown): string {
  if (raw == null || raw === '') {
    return '';
  }

  if (typeof raw === 'string') {
    return raw;
  }

  if (typeof raw !== 'object') {
    return String(raw);
  }

  const body = raw as Record<string, unknown>;
  const message = firstText(body['message'], body['title'], body['detail'], body['Message']);
  const extra = body['details'] ?? body['Details'] ?? body['errors'] ?? body['Errors'];
  const extraText =
    extra == null ? '' : typeof extra === 'string' ? extra : JSON.stringify(extra, null, 2);

  if (message && extraText && extraText !== message) {
    return `${message}\n\n${extraText}`;
  }

  if (message || extraText) {
    return message || extraText;
  }

  return JSON.stringify(body, null, 2);
}

function firstText(...values: unknown[]): string {
  for (const value of values) {
    if (typeof value === 'string' && value.trim()) {
      return value.trim();
    }
  }

  return '';
}
