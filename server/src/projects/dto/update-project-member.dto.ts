import { IsEnum } from 'class-validator';
import { ProjectMemberRole } from '../project.entity';

export class UpdateProjectMemberDto {
  @IsEnum(ProjectMemberRole)
  role: ProjectMemberRole;
}