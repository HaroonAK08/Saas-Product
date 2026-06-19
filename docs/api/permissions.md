# Workspaces API (Phase 2)

See [workspaces.md](./workspaces.md) for workspace endpoints.

# Roles & Permissions (Phase 3)

## Roles

| Role | Value |
|------|-------|
| Owner | `owner` |
| Admin | `admin` |
| Manager | `manager` |
| Member | `member` |

## Permission matrix

| Action | Owner | Admin | Manager | Member |
|--------|-------|-------|---------|--------|
| Delete workspace | ✓ | ✗ | ✗ | ✗ |
| Invite members | ✓ | ✓ | ✗ | ✗ |
| Create project | ✓ | ✓ | ✓ | ✗ |
| Delete project | ✓ | ✓ | ✗ | ✗ |
| Assign tasks | ✓ | ✓ | ✓ | ✗ |
| Complete own task | ✓ | ✓ | ✓ | ✓ |

Denied requests return **403** with a message describing required role(s) and the user's current role.

## Project endpoints

```
GET/POST  /api/v1/workspaces/{workspace_id}/projects/
GET/PATCH/DELETE  /api/v1/projects/{id}/
```

## Task endpoints

```
GET/POST  /api/v1/projects/{project_id}/tasks/
GET/PATCH/DELETE  /api/v1/tasks/{id}/
POST      /api/v1/tasks/{id}/assign/
POST      /api/v1/tasks/{id}/complete/
```
