# Especificación de Seguridad Firestore — AISO Tutor de Oratoria

## 1. Invariantes de Datos
1. **Aislamiento Estricto de Propietario (`uid`)**: Todo perfil (`/users/{userId}`), sesión de chat (`/users/{userId}/tutorSessions/{sessionId}`), mensaje (`/messages/{messageId}`) y lección (`/users/{userId}/lessons/{lessonId}`) solo es accesible cuando `request.auth != null`, `request.auth.token.email_verified == true` y `request.auth.uid == userId == resource.data.uid`.
2. **Integridad Relacional (Master Gate)**: No se pueden crear sesiones ni lecciones sin que exista el perfil padre `/users/{userId}`, ni crear mensajes sin que exista la sesión padre `/users/{userId}/tutorSessions/{sessionId}` perteneciente al mismo usuario.
3. **Bloqueo de Campos Sombra y Límites de Tamaño**: Cada documento exige `hasAll(...)` y `hasOnly(...)` sobre sus llaves exactas y valida tipos y `.size()` máximo en cada cadena y arreglo.
4. **Inmutabilidad y Bloqueo de Estado Terminal**: `uid`, `sessionId` y `createdAt` son inmutables; los timestamps se validan con `request.time`; una lección en estado `'completed'` bloquea modificaciones posteriores (`Terminal State Locking`).

## 2. "Dirty Dozen" Payloads (Pruebas Adversarias)
1. **Lectura anónima**: `get /users/uidA` sin autenticación -> `PERMISSION_DENIED`.
2. **Acceso cruzado de usuario**: `get /users/uidB/lessons/lesson1` autenticado como `uidA` -> `PERMISSION_DENIED`.
3. **Suplantación de `uid` en creación**: `create /users/uidA/lessons/l1` con `data.uid = 'uidB'` -> `PERMISSION_DENIED`.
4. **Correo no verificado**: `create /users/uidA` con `email_verified = false` -> `PERMISSION_DENIED`.
5. **Campo sombra (`Shadow Update`)**: `create /users/uidA` incluyendo campo extra `isAdmin: true` -> `PERMISSION_DENIED`.
6. **ID venenoso (>128 chars o caracteres inválidos)**: `create /users/uidA/lessons/abc$..150chars` -> `PERMISSION_DENIED`.
7. **Falsificación de timestamp**: `create /users/uidA/lessons/l1` con `createdAt` manual distinto a `request.time` -> `PERMISSION_DENIED`.
8. **Mutación de campo inmutable**: `update /users/uidA/lessons/l1` intentando cambiar `createdAt` o `uid` -> `PERMISSION_DENIED`.
9. **Actualización fuera de acciones permitidas**: `update /users/uidA/lessons/l1` modificando `theorySummary` o `quiz` -> `PERMISSION_DENIED`.
10. **Violación de estado terminal**: `update /users/uidA/lessons/l1` cuando `existing().status == 'completed'` -> `PERMISSION_DENIED`.
11. **Inyección de arreglo sin límite / tipo inválido**: `create /users/uidA/lessons/l1` con `theoryKeyPoints` de >6 elementos o primer elemento numérico -> `PERMISSION_DENIED`.
12. **Listado abierto (`list` scraping)**: `list /users` o `list /users/uidB/lessons` como `uidA` -> `PERMISSION_DENIED`.
