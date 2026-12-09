# Security Specification — YACHAY OFFLINE

## 1. Data Invariants
1. Un perfil privado (`/users/{userId}`) contiene PII (`email`, `fullName`) y solo puede ser leído, creado, actualizado o eliminado por el usuario autenticado cuyo `request.auth.uid == userId` y que posea `request.auth.token.email_verified == true`.
2. Las entradas públicas de clasificación (`/leaderboard/{userId}`) nunca almacenan `email` ni `fullName`, solo campos públicos (`uid`, `nickname`, `school`, `grade`, `avatar`, `points`, `streak`, `level`, `updatedAt`).
3. Todos los campos `createdAt` y `updatedAt` deben coincidir estrictamente con `request.time`, y `uid` debe ser inmutable y coincidir con `request.auth.uid`.
4. Ningún usuario puede modificar documentos de otro usuario ni inyectar campos fantasma (`isAdmin`, `role`, etc.).

## 2. Dirty Dozen Adversarial Payloads (Expect PERMISSION_DENIED)
1. **Unauthenticated Read (`/users/abc`)**: Sin `request.auth`.
2. **Unverified Email Write (`/users/abc`)**: `request.auth.token.email_verified == false`.
3. **Cross-User Read (`/users/victimUid`)**: `request.auth.uid == 'attackerUid'`.
4. **Cross-User Write (`/leaderboard/victimUid`)**: `request.auth.uid == 'attackerUid'`.
5. **Shadow Field Injection (`/users/uid`)**: Campo extra `{ isAdmin: true }` o `{ role: 'admin' }`.
6. **PII Leak in Leaderboard (`/leaderboard/uid`)**: Campo extra `{ email: 'x@y.com' }`.
7. **UID Spoofing on Create (`/users/uid`)**: `data.uid == 'otherUid'`.
8. **Immutable UID Mutation on Update (`/users/uid`)**: Intento de cambiar `uid` o `createdAt`.
9. **Client Timestamp Forgery (`/users/uid`)**: `updatedAt` distinto de `request.time`.
10. **Oversized String Poisoning (`/users/uid`)**: `nickname` con 500 caracteres (> 30 max).
11. **Invalid ID Path Injection (`/users/../../evil`)**: Path variable que no cumple `^[a-zA-Z0-9_\-]+$`.
12. **List Scraping on Private Users (`/users`)**: Consulta `list` sobre `/users` por otro usuario o sin filtro.
