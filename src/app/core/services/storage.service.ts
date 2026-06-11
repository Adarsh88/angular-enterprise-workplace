import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class StorageService {
  sessionSet(key: string, value: string): void { sessionStorage.setItem(key, value); }
  sessionGet(key: string): string | null { return sessionStorage.getItem(key); }
  sessionRemove(key: string): void { sessionStorage.removeItem(key); }
  localSet(key: string, value: string): void { localStorage.setItem(key, value); }
  localGet(key: string): string | null { return localStorage.getItem(key); }
  localRemove(key: string): void { localStorage.removeItem(key); }
}
