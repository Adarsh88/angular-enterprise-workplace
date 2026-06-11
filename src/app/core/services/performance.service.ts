import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class PerformanceService {
  observeCatalogueVitals(): void {
    if (!('PerformanceObserver' in window)) return;
    const lcpObserver = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) console.log('LCP entry', entry);
    });
    lcpObserver.observe({ type: 'largest-contentful-paint', buffered: true });
    const clsObserver = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) console.log('CLS entry', entry);
    });
    clsObserver.observe({ type: 'layout-shift', buffered: true });
  }
}
