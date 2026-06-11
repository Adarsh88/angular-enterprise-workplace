# Native Federation Plan

## Apps

- shell
- auth
- admin
- storefront

## Shared singletons

- AuthService
- ProductService
- CartStore
- EventBusService

## Runtime manifest

Use `@angular-architects/native-federation` with a versioned runtime manifest loaded by the shell at startup.

## Communication

- Shared singleton services for auth and cart.
- Event bus for low-coupling cross-remote events.
- Router handoff from shell to remotes.

## Fallback strategy

If a remote fails, route to a degraded local shell screen and surface a toast with retry.
