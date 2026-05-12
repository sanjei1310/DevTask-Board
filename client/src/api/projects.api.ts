import { api } from './axios';
import type { AddProjectMemberInput, CreateProjectInput, Project, ProjectMember, ProjectMemberRole } from '../types';

export const getProjects = async (): Promise<Project[]> => {
  const { data } = await api.get<{ projects: Project[] }>('/projects');
  return data.projects;
};

export const getProject = async (id: string): Promise<Project> => {
  const { data } = await api.get<{ project: Project }>(`/projects/${id}`);
  return data.project;
};

export const createProject = async (input: CreateProjectInput): Promise<Project> => {
  const { data } = await api.post<{ project: Project }>('/projects', input);
  return data.project;
};

export const updateProject = async (id: string, input: Partial<CreateProjectInput>): Promise<Project> => {
  const { data } = await api.patch<{ project: Project }>(`/projects/${id}`, input);
  return data.project;
};

export const deleteProject = async (id: string): Promise<void> => {
  await api.delete(`/projects/${id}`);
};

export const getProjectMembers = async (projectId: string): Promise<ProjectMember[]> => {
  const { data } = await api.get<{ members: ProjectMember[] }>(`/projects/${projectId}/members`);
  return data.members;
};

export const addProjectMember = async (projectId: string, input: AddProjectMemberInput): Promise<ProjectMember[]> => {
  const { data } = await api.post<{ members: ProjectMember[] }>(`/projects/${projectId}/members`, input);
  return data.members;
};

export const updateProjectMember = async (projectId: string, userId: string, role: ProjectMemberRole): Promise<ProjectMember[]> => {
  const { data } = await api.patch<{ members: ProjectMember[] }>(`/projects/${projectId}/members/${userId}`, { role });
  return data.members;
};

export const removeProjectMember = async (projectId: string, userId: string): Promise<ProjectMember[]> => {
  const { data } = await api.delete<{ members: ProjectMember[] }>(`/projects/${projectId}/members/${userId}`);
  return data.members;
};