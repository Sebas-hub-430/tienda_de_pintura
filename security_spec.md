# PINTURE´S — Especificación de Seguridad Firestore

## 1. Invariantes de Datos
1. **Aislamiento por Propietario (`ownerId`)**: Todo documento en `finished_products`, `lab_bases`, `lab_tints` y `movements` pertenece a un `ownerId` que debe coincidir exactamente con `request.auth.uid` en creación, lectura, listado, actualización y borrado.
2. **Usuarios Verificados**: Todas las escrituras requieren `request.auth != null && request.auth.token.email_verified == true`.
3. **Integridad Temporal**: `createdAt` debe ser igual a `request.time` al crear y es inmutable en actualizaciones. `updatedAt` debe ser igual a `request.time` en creación y actualización.
4. **Inmutabilidad de Auditoría**: Los registros en `/movements/{movementId}` son de solo creación y lectura (`allow update, delete: if false;`).
5. **Validación Estricta de Esquema y Tamaños**: Cada string tiene límite explícito `.size()`, los arreglos como `compatibleWith` están acotados a máximo 3 valores permitidos, y no se permiten campos fantasma (`hasOnly` / `affectedKeys().hasOnly()`).
6. **Hardening de IDs**: Todo ID de documento en rutas de un solo documento cumple `^[a-zA-Z0-9_-]+$` y tamaño `<= 128`.

## 2. "Dirty Dozen" Payloads (Pruebas Adversarias)
1. **Unauthenticated Read/Write**: Intentar leer/escribir `/finished_products/fp-01` sin `request.auth` -> `PERMISSION_DENIED`.
2. **Unverified Email Write**: Usuario con `email_verified: false` intenta crear en `/lab_bases/lb-01` -> `PERMISSION_DENIED`.
3. **Identity Spoofing on Create**: Usuario A intenta crear en `/finished_products/fp-99` con `ownerId: "user-B"` -> `PERMISSION_DENIED`.
4. **Cross-Owner List Query**: Usuario A ejecuta `list` sobre `/lab_tints` sin filtro `where('ownerId', '==', uidA)` -> `PERMISSION_DENIED`.
5. **Shadow Field Injection**: Enviar campo extra `isAdmin: true` en `/users/{uid}` o `/finished_products/fp-01` -> `PERMISSION_DENIED`.
6. **ID Poisoning**: Intentar crear `/finished_products/bad$id..123` o ID > 128 chars -> `PERMISSION_DENIED`.
7. **Owner Mutation on Update**: Usuario A intenta cambiar `ownerId` en un `update` de `/lab_bases/lb-01` -> `PERMISSION_DENIED`.
8. **Client Timestamp Spoofing**: Enviar `createdAt` o `updatedAt` distinto a `request.time` -> `PERMISSION_DENIED`.
9. **Immutable Audit Tampering**: Intentar `update` o `delete` sobre `/movements/mov-01` -> `PERMISSION_DENIED`.
10. **Negative Stock / Resource Poisoning**: Enviar `stock: -5` o `name` de 500 caracteres -> `PERMISSION_DENIED`.
11. **Array Pollution on `compatibleWith`**: Enviar `compatibleWith: ["Arquitectónica", "Hack"]` o lista vacía `[]` en `/lab_tints/lt-01` -> `PERMISSION_DENIED`.
12. **Invalid HEX Color Format**: Enviar `color.hex: "not-a-color"` en `/lab_tints/lt-01` -> `PERMISSION_DENIED`.
