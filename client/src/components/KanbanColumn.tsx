import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useDroppable } from '@dnd-kit/core';
import type { Task, TaskStatus } from '../types';
import { TaskCard } from './TaskCard';

const headerClasses: Record<TaskStatus, string> = {
  TODO: 'bg-slate-100 text-slate-700',
  IN_PROGRESS: 'bg-blue-100 text-blue-700',
  IN_REVIEW: 'bg-purple-100 text-purple-700',
  DONE: 'bg-green-100 text-green-700',
};

interface Props {
  status: TaskStatus;
  label: string;
  tasks: Task[];
  canAddTask: boolean;
  onTaskClick: (task: Task) => void;
  onAddTask: () => void;
}

export const KanbanColumn = ({ status, label, tasks, canAddTask, onTaskClick, onAddTask }: Props) => {
  const { setNodeRef, isOver } = useDroppable({ id: status, data: { type: 'column', status } });

  return (
    <section ref={setNodeRef} className={`flex min-h-[520px] flex-col rounded-lg border border-slate-200 bg-slate-50 p-3 ${isOver ? 'ring-2 ring-accent' : ''}`}>
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className={`rounded-full px-3 py-1 text-sm font-semibold ${headerClasses[status]}`}>{label}</div>
        <span className="rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-slate-500 shadow-sm">{tasks.length}</span>
      </div>
      {canAddTask && <button onClick={onAddTask} className="mb-3 rounded-lg border border-dashed border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-500 hover:border-accent hover:text-accent">Add Task</button>}
      <SortableContext items={tasks.map((task) => task.id)} strategy={verticalListSortingStrategy}>
        <div className="flex flex-1 flex-col gap-3">
          {tasks.map((task) => <TaskCard key={task.id} task={task} onClick={() => onTaskClick(task)} />)}
        </div>
      </SortableContext>
    </section>
  );
};