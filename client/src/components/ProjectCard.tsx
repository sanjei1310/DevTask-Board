import { FolderKanban } from 'lucide-react';
import type { Project } from '../types';

interface Props {
  project: Project;
  onClick: () => void;
}

export const ProjectCard = ({ project, onClick }: Props) => (
  <button onClick={onClick} className="rounded-lg border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md">
    <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg bg-indigo-50 text-accent">
      <FolderKanban className="h-5 w-5" />
    </div>
    <h3 className="line-clamp-1 text-lg font-semibold text-slate-900">{project.name}</h3>
    <p className="mt-2 line-clamp-2 min-h-10 text-sm text-slate-500">{project.description || 'No description provided.'}</p>
    <p className="mt-5 text-xs font-medium uppercase text-slate-400">Created {new Date(project.createdAt).toLocaleDateString()}</p>
  </button>
);
