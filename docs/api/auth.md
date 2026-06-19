# Auth API (Phase 1)

Base URL: `http://localhost:8000/api/v1/auth/`

## POST /register/

**Auth:** Public

```json
{ "email": "user@example.com", "name": "Jane Doe", "password": "securepass" }
```

**Response 200:**

```json
{
  "user": { "id": 1, "email": "...", "name": "...", "avatar": "", "date_joined": "..." },
  "tokens": { "access": "...", "refresh": "..." }
}
```

## POST /login/

**Auth:** Public

```json
{ "email": "user@example.com", "password": "securepass" }
```

## POST /logout/

**Auth:** Required

```json
{ "refresh": "<refresh_token>" }
```

## POST /refresh/

**Auth:** Public

```json
{ "refresh": "<refresh_token>" }
```

## GET /me/

**Auth:** Required (`Authorization: Bearer <access>`)

## POST /forgot-password/

**Auth:** Public

```json
{ "email": "user@example.com" }
```

## POST /reset-password/

**Auth:** Public

```json
{ "token": "<reset_token>", "password": "newpassword" }
```

## POST /google/

**Auth:** Public

```json
{ "id_token": "<google_id_token>" }
```

Requires `GOOGLE_CLIENT_ID` on backend and `NEXT_PUBLIC_GOOGLE_CLIENT_ID` on frontend.
