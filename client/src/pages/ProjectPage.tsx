import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { KanbanBoard } from '../components/KanbanBoard';
import { Navbar } from '../components/Navbar';
import { ProjectTeamPanel } from '../components/ProjectTeamPanel';
import { useProject, useProjectMembers } from '../hooks/useProjects';
import { useTasks } from '../hooks/useTasks';

export const ProjectPage = () => {
  const { id = '' } = useParams();
  const projectQuery = useProject(id);
  const membersQuery = useProjectMembers(id);
  const tasksQuery = useTasks(id);
  const isLead = projectQuery.data?.currentUserRole === 'LEAD';
  const members = membersQuery.data || projectQuery.data?.members || [];

  return (
    <div className="flex min-h-screen bg-white">
      <Navbar />
      <main className="flex-1 overflow-x-hidden p-8">
        <Link to="/dashboard" className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-accent"><ArrowLeft className="h-4 w-4" />Back to projects</Link>
        {projectQuery.isLoading ? <p className="text-slate-500">Loading project...</p> : null}
        {projectQuery.isError ? <p className="rounded-lg bg-red-50 p-4 text-red-700">Project not found or unavailable.</p> : null}
        {projectQuery.data ? (
          <>
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="text-3xl font-bold text-slate-900">{projectQuery.data.name}</h1>
                  {projectQuery.data.currentUserRole && <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-accent">{projectQuery.data.currentUserRole}</span>}
                </div>
                {projectQuery.data.description && <p className="mt-2 max-w-3xl text-slate-500">{projectQuery.data.description}</p>}
              </div>
            </div>
            {membersQuery.isError ? <p className="mb-6 rounded-lg bg-red-50 p-4 text-red-700">Unable to load project members.</p> : null}
            <ProjectTeamPanel projectId={id} members={members} ownerId={projectQuery.data.ownerId} canManage={isLead} />
            {tasksQuery.isLoading ? <p className="text-slate-500">Loading tasks...</p> : null}
            {tasksQuery.isError ? <p className="rounded-lg bg-red-50 p-4 text-red-700">Unable to load tasks.</p> : null}
            <KanbanBoard projectId={id} tasks={tasksQuery.data || []} members={members} canManageTasks={isLead} />
          </>
        ) : null}
      </main>
    </div>
  );
};