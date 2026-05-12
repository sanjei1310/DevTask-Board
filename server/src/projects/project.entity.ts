import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export enum ProjectMemberRole {
  LEAD = 'LEAD',
  MEMBER = 'MEMBER',
}

export class ProjectMember {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ enum: ProjectMemberRole, default: ProjectMemberRole.MEMBER })
  role: ProjectMemberRole;

  @Prop({ type: Date, default: Date.now })
  addedAt: Date;
}

export type ProjectDocument = HydratedDocument<Project>;

@Schema({ timestamps: { createdAt: true, updatedAt: false }, collection: 'projects' })
export class Project {
  id: string;

  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ type: String, default: '' })
  description?: string;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  ownerId: Types.ObjectId;

  @Prop({ type: [ProjectMember], default: [] })
  members: ProjectMember[];

  createdAt: Date;
}

export const ProjectSchema = SchemaFactory.createForClass(Project);

ProjectSchema.index({ 'members.userId': 1 });
ProjectSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (_doc, ret: Record<string, any>) => {
    ret.id = ret._id.toString();
    ret.ownerId = ret.ownerId?.toString();
    ret.members = ret.members?.map((member: Record<string, any>) => ({
      userId: member.userId?.toString(),
      role: member.role,
      addedAt: member.addedAt,
    })) || [];
    delete ret._id;
    return ret;
  },
});