export type WorkspaceRole = "owner" | "admin" | "manager" | "member";

export type Workspace = {
  id: number;
  name: string;
  slug: string;
  owner: {
    id: number;
    email: string;
    name: string;
    avatar: string;
    date_joined: string;
  };
  member_count: number;
  my_role: WorkspaceRole | null;
  created_at: string;
  updated_at: string;
};

export type WorkspaceMember = {
  id: number;
  user: {
    id: number;
    email: string;
    name: string;
    avatar: string;
    date_joined: string;
  };
  role: WorkspaceRole;
  joined_at: string;
};
