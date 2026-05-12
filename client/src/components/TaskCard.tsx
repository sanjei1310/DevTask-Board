import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical } from 'lucide-react';
import type { Task, TaskPriority } from '../types';
import { UserAvatar } from './UserAvatar';

const priorityClasses: Record<TaskPriority, string> = {
  LOW: 'bg-green-100 text-green-700',
  MEDIUM: 'bg-yellow-100 text-yellow-700',
  HIGH: 'bg-red-100 text-red-700',
};

interface Props {
  task: Task;
  onClick: () => void;
}

export const TaskCard = ({ task, onClick }: Props) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: task.id, data: { type: 'task', task } });
  const style = { transform: CSS.Transform.toString(transform), transition };

  return (
    <div ref={setNodeRef} style={style} onClick={onClick} className={`rounded-lg bg-white p-4 shadow-sm transition hover:shadow-md ${isDragging ? 'opacity-60' : ''}`}>
      <div className="flex items-start gap-3">
        <button type="button" className="mt-0.5 cursor-grab rounded p-1 text-slate-400 hover:bg-slate-100" title="Drag task" onClick={(event) => event.stopPropagation()} {...attributes} {...listeners}>
          <GripVertical className="h-4 w-4" />
        </button>
        <div className="min-w-0 flex-1">
          <h3 className="break-words text-sm font-semibold text-slate-900">{task.title}</h3>
          {task.description && <p className="mt-2 line-clamp-2 text-sm text-slate-500">{task.description}</p>}
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between gap-3">
        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${priorityClasses[task.priority]}`}>{task.priority}</span>
        <UserAvatar user={task.assignee} size="sm" />
      </div>
      {task.dueDate && <p className="mt-3 text-xs font-medium text-slate-500">Due {new Date(task.dueDate).toLocaleDateString()}</p>}
    </div>
  );
};
