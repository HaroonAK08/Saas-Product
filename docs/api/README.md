# API Documentation Template

Use this template when documenting new endpoints.

---

## Endpoint

**Method:** `GET`  
**Path:** `/api/v1/example/`  
**Auth:** Required | Public  
**Permission:** Owner | Admin | Member  

### Description

Brief description of what this endpoint does.

### Request

#### Headers

| Header | Required | Description |
|--------|----------|-------------|
| `Authorization` | Yes | `Bearer <access_token>` |
| `Content-Type` | Yes | `application/json` |

#### Body

```json
{
  "field": "value"
}
```

### Response

#### 200 OK

```json
{
  "id": "uuid",
  "field": "value"
}
```

#### 400 Bad Request

```json
{
  "detail": "Validation error message"
}
```

#### 401 Unauthorized

```json
{
  "detail": "Authentication credentials were not provided."
}
```

### Example

```bash
curl -X GET http://localhost:8000/api/v1/example/ \
  -H "Authorization: Bearer <token>"
```

---

## Implemented endpoints (Phase 0)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/v1/health/` | Public | Service health + DB/Redis checks |

See [auth.md](./auth.md) for Phase 1 authentication endpoints.

See [workspaces.md](./workspaces.md) for Phase 2 workspace endpoints.

See [permissions.md](./permissions.md) for Phase 3 roles and permission matrix.

See [tasks.md](./tasks.md) for Phase 5 task lifecycle, comments, and filters.
