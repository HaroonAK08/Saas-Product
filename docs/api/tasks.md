# Tasks API (Phase 5)

## Task fields

| Field | Values |
|-------|--------|
| `priority` | `low`, `medium`, `high`, `urgent` |
| `status` | `todo`, `in_progress`, `review`, `done` |

## Endpoints

### List / create (project-scoped)

```
GET  /api/v1/projects/{project_id}/tasks/
POST /api/v1/projects/{project_id}/tasks/
```

**Query filters:** `?status=todo&priority=high&assignee=me|unassigned|{user_id}`

### Task detail

```
GET    /api/v1/tasks/{id}/
PATCH  /api/v1/tasks/{id}/
DELETE /api/v1/tasks/{id}/
```

### Comments

```
GET  /api/v1/tasks/{id}/comments/
POST /api/v1/tasks/{id}/comments/
```

**POST body:** `{ "body": "Comment text" }`

### Additional actions

```
POST /api/v1/tasks/{id}/assign/
POST /api/v1/tasks/{id}/complete/
```
