import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { ProjectsService } from '../projects/projects.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskStatusDto } from './dto/update-task-status.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { Task, TaskDocument, TaskPriority, TaskStatus } from './task.entity';

interface PopulatedUser {
  _id: Types.ObjectId;
  name: string;
  email: string;
}

type TaskWithOptionalAssignee = TaskDocument & Record<string, any>;

export interface TaskResponse {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  projectId: string;
  assigneeId?: string;
  assignee?: { id: string; name: string; email: string };
  dueDate?: string;
  createdAt: Date;
}

@Injectable()
export class TasksService {
  constructor(
    @InjectModel(Task.name) private readonly taskModel: Model<TaskDocument>,
    private readonly projectsService: ProjectsService,
  ) {}

  async findByProject(projectId: string, userId: string): Promise<TaskResponse[]> {
    await this.projectsService.ensureProjectMember(projectId, userId);
    const tasks = await this.taskModel
      .find({ projectId: new Types.ObjectId(projectId) })
      .populate('assigneeId', 'name email')
      .sort({ createdAt: 1 })
      .exec();
    return tasks.map((task) => this.toResponse(task as TaskWithOptionalAssignee));
  }

  async findOne(id: string, userId: string): Promise<TaskResponse> {
    const task = await this.findAccessibleTaskDocument(id, userId);
    return this.toResponse(task);
  }

  private async findAccessibleTaskDocument(id: string, userId: string): Promise<TaskWithOptionalAssignee> {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException('Task not found');
    }
    const task = await this.taskModel.findById(id).populate('assigneeId', 'name email').exec();
    if (!task) {
      throw new NotFoundException('Task not found');
    }
    await this.projectsService.ensureProjectMember(task.projectId.toString(), userId);
    return task as TaskWithOptionalAssignee;
  }

  private async findLeadTaskDocument(id: string, userId: string): Promise<TaskWithOptionalAssignee> {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException('Task not found');
    }
    const task = await this.taskModel.findById(id).populate('assigneeId', 'name email').exec();
    if (!task) {
      throw new NotFoundException('Task not found');
    }
    await this.projectsService.findLeadDocument(task.projectId.toString(), userId);
    return task as TaskWithOptionalAssignee;
  }

  async create(dto: CreateTaskDto, userId: string): Promise<TaskResponse> {
    await this.projectsService.findLeadDocument(dto.projectId, userId);
    await this.projectsService.ensureAssigneeBelongsToProject(dto.projectId, dto.assigneeId);
    const task = await this.taskModel.create({
      ...dto,
      projectId: new Types.ObjectId(dto.projectId),
      assigneeId: dto.assigneeId ? new Types.ObjectId(dto.assigneeId) : null,
      dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
    });
    return this.findOne(task._id.toString(), userId);
  }

  async update(id: string, dto: UpdateTaskDto, userId: string): Promise<TaskResponse> {
    const task = await this.findLeadTaskDocument(id, userId);
    if (!task.projectId) {
      throw new BadRequestException('Task is missing a project');
    }
    await this.projectsService.ensureAssigneeBelongsToProject(task.projectId.toString(), dto.assigneeId);

    const update: Record<string, unknown> = { ...dto };
    if (dto.assigneeId !== undefined) {
      update.assigneeId = dto.assigneeId ? new Types.ObjectId(dto.assigneeId) : null;
    }
    if (dto.dueDate !== undefined) {
      update.dueDate = dto.dueDate ? new Date(dto.dueDate) : null;
    }

    const updated = await this.taskModel.findByIdAndUpdate(id, { $set: update }, { new: true }).exec();
    if (!updated) {
      throw new NotFoundException('Task not found');
    }
    return this.findOne(id, userId);
  }

  async updateStatus(id: string, dto: UpdateTaskStatusDto, userId: string): Promise<TaskResponse> {
    const task = await this.findAccessibleTaskDocument(id, userId);
    const isLead = await this.isProjectLead(task.projectId.toString(), userId);
    const isAssignee = task.assigneeId && this.assigneeIdFromTask(task) === userId;
    if (!isLead && !isAssignee) {
      throw new BadRequestException('Only project leads or the assigned team member can move this task');
    }

    const updated = await this.taskModel.findByIdAndUpdate(id, { $set: { status: dto.status } }, { new: true }).exec();
    if (!updated) {
      throw new NotFoundException('Task not found');
    }
    return this.findOne(id, userId);
  }

  async remove(id: string, userId: string): Promise<{ deleted: true }> {
    await this.findLeadTaskDocument(id, userId);
    await this.taskModel.findByIdAndDelete(id).exec();
    return { deleted: true };
  }

  private async isProjectLead(projectId: string, userId: string): Promise<boolean> {
    try {
      await this.projectsService.findLeadDocument(projectId, userId);
      return true;
    } catch {
      return false;
    }
  }

  private assigneeIdFromTask(task: TaskWithOptionalAssignee): string | undefined {
    const rawAssignee = task.assigneeId as Types.ObjectId | PopulatedUser | null | undefined;
    if (!rawAssignee) return undefined;
    return rawAssignee instanceof Types.ObjectId ? rawAssignee.toString() : rawAssignee._id.toString();
  }

  private toResponse(task: TaskWithOptionalAssignee): TaskResponse {
    const rawAssignee = task.assigneeId as Types.ObjectId | PopulatedUser | null | undefined;
    const assignee = rawAssignee && !(rawAssignee instanceof Types.ObjectId) && rawAssignee.name
      ? { id: rawAssignee._id.toString(), name: rawAssignee.name, email: rawAssignee.email }
      : undefined;
    const assigneeId = rawAssignee
      ? rawAssignee instanceof Types.ObjectId
        ? rawAssignee.toString()
        : rawAssignee._id.toString()
      : undefined;

    return {
      id: task._id.toString(),
      title: task.title,
      description: task.description,
      status: task.status,
      priority: task.priority,
      projectId: task.projectId.toString(),
      assigneeId,
      assignee,
      dueDate: task.dueDate ? task.dueDate.toISOString().slice(0, 10) : undefined,
      createdAt: task.createdAt,
    };
  }
}