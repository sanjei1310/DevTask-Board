import { IsEnum, IsMongoId, IsOptional } from 'class-validator';
import { ProjectMemberRole } from '../project.entity';

export class AddProjectMemberDto {
  @IsMongoId()
  userId: string;

  @IsEnum(ProjectMemberRole)
  @IsOptional()
  role?: ProjectMemberRole;
}