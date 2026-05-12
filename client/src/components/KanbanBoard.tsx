import { DndContext, DragEndEvent, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { useMemo, useState } from 'react';
import { useAuthStore } from '../store/authStore';
import { useTaskMutations } from '../hooks/useTasks';
import type { ProjectMember, Task, TaskStatus } from '../types';
import { KanbanColumn } from './KanbanColumn';
import { TaskModal } from './TaskModal';

const columns: Array<{ status: TaskStatus; label: string }> = [
  { status: 'TODO', label: 'Todo' },
  { status: 'IN_PROGRESS', label: 'In Progress' },
  { status: 'IN_REVIEW', label: 'In Review' },
  { status: 'DONE', label: 'Done' },
];

interface Props {
  projectId: string;
  tasks: Task[];
  members: ProjectMember[];
  canManageTasks: boolean;
}

export const KanbanBoard = ({ projectId, tasks, members, canManageTasks }: Props) => {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));
  const currentUser = useAuthStore((state) => state.user);
  const { updateStatus } = useTaskMutations(projectId);
  const [modal, setModal] = useState<{ mode: 'create' | 'edit'; status: TaskStatus; task?: Task | null } | null>(null);

  const grouped = useMemo(() => columns.reduce<Record<TaskStatus, Task[]>>((acc, column) => {
    acc[column.status] = tasks.filter((task) => task.status === column.status);
    return acc;
  }, { TODO: [], IN_PROGRESS: [], IN_REVIEW: [], DONE: [] }), [tasks]);

  const findStatusForOver = (overId: string): TaskStatus | null => {
    if (columns.some((column) => column.status === overId)) return overId as TaskStatus;
    return tasks.find((task) => task.id === overId)?.status || null;
  };

  const onDragEnd = (event: DragEndEvent) => {
    const task = tasks.find((item) => item.id === event.active.id);
    const overId = event.over?.id?.toString();
    if (!task || !overId) return;
    if (!canManageTasks && task.assigneeId !== currentUser?.id) return;
    const nextStatus = findStatusForOver(overId);
    if (nextStatus && nextStatus !== task.status) {
      updateStatus.mutate({ id: task.id, status: nextStatus });
    }
  };

  return (
    <>
      {!canManageTasks && <p className="mb-4 rounded-lg bg-slate-50 p-3 text-sm text-slate-500">You can move tasks assigned to you. Project leads manage task details and assignments.</p>}
      <DndContext sensors={sensors} onDragEnd={onDragEnd}>
        <div className="grid gap-4 xl:grid-cols-4 lg:grid-cols-2">
          {columns.map((column) => (
            <KanbanColumn
              key={column.status}
              status={column.status}
              label={column.label}
              tasks={grouped[column.status]}
              canAddTask={canManageTasks}
              onTaskClick={(task) => setModal({ mode: 'edit', status: task.status, task })}
              onAddTask={() => setModal({ mode: 'create', status: column.status })}
            />
          ))}
        </div>
      </DndContext>
      <TaskModal open={Boolean(modal)} mode={modal?.mode || 'create'} projectId={projectId} status={modal?.status || 'TODO'} task={modal?.task || null} members={members} canManage={canManageTasks} onClose={() => setModal(null)} />
    </>
  );
};