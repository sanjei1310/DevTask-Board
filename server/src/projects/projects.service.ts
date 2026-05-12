import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Task, TaskDocument } from '../tasks/task.entity';
import { User, UserDocument } from '../users/user.entity';
import { AddProjectMemberDto } from './dto/add-project-member.dto';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectMemberDto } from './dto/update-project-member.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { Project, ProjectDocument, ProjectMemberRole } from './project.entity';

export interface ProjectMemberResponse {
  userId: string;
  role: ProjectMemberRole;
  addedAt: Date;
  user?: { id: string; name: string; email: string };
}

export interface ProjectResponse {
  id: string;
  name: string;
  description?: string;
  ownerId: string;
  members: ProjectMemberResponse[];
  currentUserRole?: ProjectMemberRole;
  createdAt: Date;
}

@Injectable()
export class ProjectsService {
  constructor(
    @InjectModel(Project.name) private readonly projectModel: Model<ProjectDocument>,
    @InjectModel(Task.name) private readonly taskModel: Model<TaskDocument>,
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
  ) {}

  async findAll(userId: string): Promise<ProjectResponse[]> {
    const currentUserId = new Types.ObjectId(userId);
    const projects = await this.projectModel
      .find({ $or: [{ ownerId: currentUserId }, { 'members.userId': currentUserId }] })
      .sort({ createdAt: -1 })
      .exec();
    return projects.map((project) => this.toResponse(project, userId));
  }

  async findOne(id: string, userId: string): Promise<ProjectResponse> {
    const project = await this.findAccessibleDocument(id, userId);
    return this.toResponse(project, userId);
  }

  async findAccessibleDocument(id: string, userId: string): Promise<ProjectDocument> {
    this.assertValidIds(id, userId);
    const currentUserId = new Types.ObjectId(userId);
    const project = await this.projectModel
      .findOne({ _id: id, $or: [{ ownerId: currentUserId }, { 'members.userId': currentUserId }] })
      .exec();
    if (!project) {
      throw new NotFoundException('Project not found');
    }
    return project;
  }

  async findLeadDocument(id: string, userId: string): Promise<ProjectDocument> {
    const project = await this.findAccessibleDocument(id, userId);
    if (!this.isLead(project, userId)) {
      throw new ForbiddenException('Only project leads can perform this action');
    }
    return project;
  }

  async ensureProjectMember(projectId: string, userId: string): Promise<void> {
    await this.findAccessibleDocument(projectId, userId);
  }

  async ensureAssigneeBelongsToProject(projectId: string, assigneeId?: string | null): Promise<void> {
    if (!assigneeId) return;
    const project = await this.projectModel.findById(projectId).exec();
    if (!project) {
      throw new NotFoundException('Project not found');
    }
    const assigneeIsMember = project.ownerId.toString() === assigneeId || project.members.some((member) => member.userId.toString() === assigneeId);
    if (!assigneeIsMember) {
      throw new BadRequestException('Task assignee must be a member of the project');
    }
  }

  async create(dto: CreateProjectDto, ownerId: string): Promise<ProjectResponse> {
    const ownerObjectId = new Types.ObjectId(ownerId);
    const project = await this.projectModel.create({
      ...dto,
      ownerId: ownerObjectId,
      members: [{ userId: ownerObjectId, role: ProjectMemberRole.LEAD, addedAt: new Date() }],
    });
    return this.toResponse(project, ownerId);
  }

  async update(id: string, dto: UpdateProjectDto, userId: string): Promise<ProjectResponse> {
    await this.findLeadDocument(id, userId);
    const project = await this.projectModel.findByIdAndUpdate(id, { $set: dto }, { new: true }).exec();
    if (!project) {
      throw new NotFoundException('Project not found');
    }
    return this.toResponse(project, userId);
  }

  async remove(id: string, userId: string): Promise<{ deleted: true }> {
    await this.findLeadDocument(id, userId);
    const project = await this.projectModel.findByIdAndDelete(id).exec();
    if (!project) {
      throw new NotFoundException('Project not found');
    }
    await this.taskModel.deleteMany({ projectId: project._id }).exec();
    return { deleted: true };
  }

  async findMembers(id: string, userId: string): Promise<{ members: ProjectMemberResponse[] }> {
    const project = await this.findAccessibleDocument(id, userId);
    const members = await this.toMemberResponses(project);
    return { members };
  }

  async addMember(id: string, dto: AddProjectMemberDto, userId: string): Promise<{ members: ProjectMemberResponse[] }> {
    const project = await this.findLeadDocument(id, userId);
    const targetUser = await this.userModel.findById(dto.userId).exec();
    if (!targetUser) {
      throw new NotFoundException('User not found');
    }

    const existing = project.members.find((member) => member.userId.toString() === dto.userId);
    if (existing) {
      existing.role = dto.role || existing.role;
    } else {
      project.members.push({
        userId: new Types.ObjectId(dto.userId),
        role: dto.role || ProjectMemberRole.MEMBER,
        addedAt: new Date(),
      });
    }
    await project.save();
    return this.findMembers(id, userId);
  }

  async updateMember(id: string, memberUserId: string, dto: UpdateProjectMemberDto, userId: string): Promise<{ members: ProjectMemberResponse[] }> {
    const project = await this.findLeadDocument(id, userId);
    if (project.ownerId.toString() === memberUserId && dto.role !== ProjectMemberRole.LEAD) {
      throw new BadRequestException('Project owner must remain a lead');
    }
    const member = project.members.find((item) => item.userId.toString() === memberUserId);
    if (!member) {
      throw new NotFoundException('Project member not found');
    }
    member.role = dto.role;
    await project.save();
    return this.findMembers(id, userId);
  }

  async removeMember(id: string, memberUserId: string, userId: string): Promise<{ members: ProjectMemberResponse[] }> {
    const project = await this.findLeadDocument(id, userId);
    if (project.ownerId.toString() === memberUserId) {
      throw new BadRequestException('Project owner cannot be removed');
    }
    project.members = project.members.filter((member) => member.userId.toString() !== memberUserId);
    await project.save();
    await this.taskModel.updateMany({ projectId: project._id, assigneeId: new Types.ObjectId(memberUserId) }, { $set: { assigneeId: null } }).exec();
    return this.findMembers(id, userId);
  }

  isLead(project: ProjectDocument, userId: string): boolean {
    return project.ownerId.toString() === userId || project.members.some((member) => member.userId.toString() === userId && member.role === ProjectMemberRole.LEAD);
  }

  private normalizedMembers(project: ProjectDocument): ProjectMemberResponse[] {
    const members = project.members.map((member) => ({
      userId: member.userId.toString(),
      role: member.role,
      addedAt: member.addedAt,
    }));
    const ownerId = project.ownerId.toString();
    if (!members.some((member) => member.userId === ownerId)) {
      members.unshift({ userId: ownerId, role: ProjectMemberRole.LEAD, addedAt: project.createdAt });
    }
    return members;
  }

  private async toMemberResponses(project: ProjectDocument): Promise<ProjectMemberResponse[]> {
    const members = this.normalizedMembers(project);
    const userIds = members.map((member) => new Types.ObjectId(member.userId));
    const users = await this.userModel.find({ _id: { $in: userIds } }).exec();
    return members.map((member) => {
      const user = users.find((item) => item._id.toString() === member.userId);
      return {
        ...member,
        user: user ? { id: user._id.toString(), name: user.name, email: user.email } : undefined,
      };
    });
  }

  private toResponse(project: ProjectDocument, currentUserId?: string): ProjectResponse {
    return {
      id: project._id.toString(),
      name: project.name,
      description: project.description,
      ownerId: project.ownerId.toString(),
      members: this.normalizedMembers(project),
      currentUserRole: currentUserId ? this.getCurrentUserRole(project, currentUserId) : undefined,
      createdAt: project.createdAt,
    };
  }

  private getCurrentUserRole(project: ProjectDocument, userId: string): ProjectMemberRole | undefined {
    if (project.ownerId.toString() === userId) {
      return ProjectMemberRole.LEAD;
    }
    return project.members.find((member) => member.userId.toString() === userId)?.role;
  }

  private assertValidIds(...ids: string[]): void {
    if (ids.some((id) => !Types.ObjectId.isValid(id))) {
      throw new NotFoundException('Project not found');
    }
  }
}