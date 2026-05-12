export interface User {
  id: string;
  name: string;
  email: string;
}

export type ProjectMemberRole = 'LEAD' | 'MEMBER';

export interface ProjectMember {
  userId: string;
  role: ProjectMemberRole;
  addedAt: string;
  user?: User;
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  ownerId: string;
  members?: ProjectMember[];
  currentUserRole?: ProjectMemberRole;
  createdAt: string;
}

export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'IN_REVIEW' | 'DONE';
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH';

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  projectId: string;
  assigneeId?: string;
  assignee?: User;
  dueDate?: string;
  createdAt: string;
}

export interface AuthResponse {
  access_token: string;
  user: User;
}

export interface CreateProjectInput {
  name: string;
  description?: string;
}

export interface AddProjectMemberInput {
  userId: string;
  role?: ProjectMemberRole;
}

export interface CreateTaskInput {
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  projectId: string;
  assigneeId?: string;
  dueDate?: string;
}

export interface UpdateTaskInput {
  title?: string;
  description?: string;
  priority?: TaskPriority;
  assigneeId?: string | null;
  dueDate?: string | null;
}