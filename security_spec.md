# Security Specification — Toshkent Taxi 3D (Firestore)

## 1. Data Invariants
- Every document in `/users/{userId}` belongs strictly to the authenticated user whose `request.auth.uid == userId` and `request.auth.token.email_verified == true`.
- `userId`, `googleEmail`, and `createdAt` are immutable after creation.
- `playerName` must be a trimmed string between 3 and 16 characters.
- `characterType` must be strictly `'male'` or `'female'`.
- `photoURL` is optional and capped at 512 characters.
- No other user can read, list, create, update, or delete another user's profile document (PII isolation for `googleEmail`).
- All timestamp fields (`createdAt`, `lastLogin`, `updatedAt`) must equal `request.time`.
- Shadow/ghost fields are strictly rejected via `hasOnly()`.

## 2. The "Dirty Dozen" Attack Payloads (All Must Be Rejected)
1. **Unauthenticated read/write**: `auth == null` -> `PERMISSION_DENIED`.
2. **Unverified email write**: `auth.token.email_verified == false` -> `PERMISSION_DENIED`.
3. **Cross-user read (PII leak)**: User B requests `get /users/{userA}` -> `PERMISSION_DENIED`.
4. **Collection scraping**: User B requests `list /users` -> `PERMISSION_DENIED`.
5. **Identity spoofing on create**: User A creates `/users/{userA}` with `userId: "userB"` -> `PERMISSION_DENIED`.
6. **Ghost / shadow field**: User A creates profile with extra `isAdmin: true` -> `PERMISSION_DENIED`.
7. **Short/empty playerName**: `playerName: "ab"` (< 3 chars) -> `PERMISSION_DENIED`.
8. **Oversized playerName**: `playerName: "a".repeat(120)` (> 16 chars) -> `PERMISSION_DENIED`.
9. **Invalid characterType**: `characterType: "robot"` -> `PERMISSION_DENIED`.
10. **Forged client timestamp**: `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time` -> `PERMISSION_DENIED`.
11. **Mutating immutable email/owner**: User A updates `googleEmail` or `userId` or `createdAt` -> `PERMISSION_DENIED`.
12. **ID poisoning**: Path variable `{userId}` exceeds 128 chars or contains invalid characters -> `PERMISSION_DENIED`.
