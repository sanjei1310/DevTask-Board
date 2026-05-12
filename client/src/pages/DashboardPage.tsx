import { Plus } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CreateProjectModal } from '../components/CreateProjectModal';
import { Navbar } from '../components/Navbar';
import { ProjectCard } from '../components/ProjectCard';
import { useProjects } from '../hooks/useProjects';

export const DashboardPage = () => {
  const navigate = useNavigate();
  const projectsQuery = useProjects();
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-white">
      <Navbar />
      <main className="flex-1 overflow-x-hidden p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Projects</h1>
            <p className="mt-2 text-slate-500">Plan sprints, track delivery, and keep team work visible.</p>
          </div>
          <button onClick={() => setModalOpen(true)} className="flex items-center gap-2 rounded-lg bg-accent px-4 py-2 font-semibold text-white hover:bg-indigo-500" title="Create project">
            <Plus className="h-4 w-4" />New Project
          </button>
        </div>
        {projectsQuery.isLoading && <p className="mt-10 text-slate-500">Loading projects...</p>}
        {projectsQuery.isError && <p className="mt-10 rounded-lg bg-red-50 p-4 text-red-700">Unable to load projects.</p>}
        <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {projectsQuery.data?.map((project) => <ProjectCard key={project.id} project={project} onClick={() => navigate(`/projects/${project.id}`)} />)}
        </div>
        {projectsQuery.data?.length === 0 && <div className="mt-12 rounded-lg border border-dashed border-slate-300 p-10 text-center text-slate-500">Create your first project to open a Kanban board.</div>}
      </main>
      <CreateProjectModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  );
};
