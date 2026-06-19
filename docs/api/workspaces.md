# Workspaces API (Phase 2)

Base URL: `http://localhost:8000/api/v1/workspaces/`

Send active workspace context via header: `X-Workspace-ID: <id>`

## GET /workspaces/

List workspaces the authenticated user belongs to.

## POST /workspaces/

```json
{ "name": "Acme Engineering" }
```

Creates workspace and adds creator as `owner`.

## GET /workspaces/{id}/

## PATCH /workspaces/{id}/

Owner or admin only.

## DELETE /workspaces/{id}/

Owner only.

## POST /workspaces/{id}/invite/

Owner or admin only.

```json
{ "email": "teammate@company.com", "role": "member" }
```

## POST /workspaces/invites/accept/

```json
{ "token": "<invite_token>" }
```

## GET /workspaces/{id}/members/

Members of the workspace.
