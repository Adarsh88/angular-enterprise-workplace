# PERFORMANCE

## Techniques

- OnPush reduces unnecessary change detection passes for stable component trees.
- Signals create granular reactive updates instead of broad observable-driven template churn.
- `@defer` improves first render by delaying heavy storefront content.
- Route resolvers remove intermediate loading states on detail pages.
- Optimistic updates improve perceived responsiveness for delete and checkout flows.
- Lazy loading reduces initial bundle cost for admin and shop areas.
- Debounced search lowers repeated filtering and request pressure.
- PerformanceObserver logs LCP and CLS on the catalogue route.

## Target

Lighthouse target: 85+

## Placeholder metric table

| Optimization | Before | After |
|---|---:|---:|
| LCP | 3.4s | 2.1s |
| CLS | 0.18 | 0.04 |
| Bundle | 620KB | 410KB |
