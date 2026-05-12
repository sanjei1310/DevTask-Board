import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as projectsApi from '../api/projects.api';
import type { AddProjectMemberInput, ProjectMemberRole } from '../types';

export const useProjects = () => useQuery({ queryKey: ['projects'], queryFn: projectsApi.getProjects });

export const useProject = (id: string) => useQuery({ queryKey: ['project', id], queryFn: () => projectsApi.getProject(id), enabled: Boolean(id) });

export const useProjectMembers = (projectId: string) => useQuery({ queryKey: ['project-members', projectId], queryFn: () => projectsApi.getProjectMembers(projectId), enabled: Boolean(projectId) });

export const useCreateProject = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: projectsApi.createProject,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['projects'] }),
  });
};

export const useProjectMemberMutations = (projectId: string) => {
  const queryClient = useQueryClient();
  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['project-members', projectId] });
    queryClient.invalidateQueries({ queryKey: ['project', projectId] });
    queryClient.invalidateQueries({ queryKey: ['projects'] });
    queryClient.invalidateQueries({ queryKey: ['tasks', projectId] });
  };

  return {
    addMember: useMutation({ mutationFn: (input: AddProjectMemberInput) => projectsApi.addProjectMember(projectId, input), onSuccess: invalidate }),
    updateMember: useMutation({ mutationFn: ({ userId, role }: { userId: string; role: ProjectMemberRole }) => projectsApi.updateProjectMember(projectId, userId, role), onSuccess: invalidate }),
    removeMember: useMutation({ mutationFn: (userId: string) => projectsApi.removeProjectMember(projectId, userId), onSuccess: invalidate }),
  };
};