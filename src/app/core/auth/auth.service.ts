import { HttpClient } from '@angular/common/http';
import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { User } from '../models/user.model';
import { StorageService } from '../services/storage.service';
import { firstValueFrom } from 'rxjs';
import { delay } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly storage = inject(StorageService);
  readonly currentUser = signal<User | null>(null);
  readonly role = computed(() => this.currentUser()?.role ?? null);
  readonly isAuthenticated = computed(() => !!this.currentUser());
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  constructor() {
    this.restoreSession();
    effect(() => { const user = this.currentUser(); if (user) console.debug('auth state changed', user.email); });
  }

  async login(email: string, passwordHash: string): Promise<boolean> {
    this.loading.set(true);
    this.error.set(null);
    const users = await firstValueFrom(this.http.get<User[]>('assets/users.json').pipe(delay(600)));
    const user = users.find((item) => item.email === email && item.passwordHash === passwordHash) ?? null;
    this.loading.set(false);
    if (!user) { this.error.set('Invalid credentials'); return false; }
    const token = btoa(JSON.stringify({ sub: user.id, role: user.role, email: user.email }));
    this.storage.sessionSet('token', token);
    this.storage.sessionSet('user', JSON.stringify(user));
    this.currentUser.set(user);
    return true;
  }

  restoreSession(): void {
    const rawUser = this.storage.sessionGet('user');
    const token = this.storage.sessionGet('token');
    if (!rawUser || !token) return;
    this.currentUser.set(JSON.parse(rawUser) as User);
  }

  logout(): void {
    this.storage.sessionRemove('token');
    this.storage.sessionRemove('user');
    this.currentUser.set(null);
  }
}
