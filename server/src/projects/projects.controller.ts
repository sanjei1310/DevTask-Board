import { Body, Controller, Delete, Get, Param, Patch, Post, Request, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AddProjectMemberDto } from './dto/add-project-member.dto';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectMemberDto } from './dto/update-project-member.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { ProjectsService } from './projects.service';

type AuthedRequest = { user: { id: string; email: string } };

@Controller('projects')
@UseGuards(JwtAuthGuard)
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Get()
  async findAll(@Request() req: AuthedRequest) {
    return { projects: await this.projectsService.findAll(req.user.id) };
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @Request() req: AuthedRequest) {
    return { project: await this.projectsService.findOne(id, req.user.id) };
  }

  @Post()
  async create(@Body() dto: CreateProjectDto, @Request() req: AuthedRequest) {
    return { project: await this.projectsService.create(dto, req.user.id) };
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() dto: UpdateProjectDto, @Request() req: AuthedRequest) {
    return { project: await this.projectsService.update(id, dto, req.user.id) };
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Request() req: AuthedRequest) {
    return this.projectsService.remove(id, req.user.id);
  }

  @Get(':id/members')
  findMembers(@Param('id') id: string, @Request() req: AuthedRequest) {
    return this.projectsService.findMembers(id, req.user.id);
  }

  @Post(':id/members')
  addMember(@Param('id') id: string, @Body() dto: AddProjectMemberDto, @Request() req: AuthedRequest) {
    return this.projectsService.addMember(id, dto, req.user.id);
  }

  @Patch(':id/members/:userId')
  updateMember(@Param('id') id: string, @Param('userId') userId: string, @Body() dto: UpdateProjectMemberDto, @Request() req: AuthedRequest) {
    return this.projectsService.updateMember(id, userId, dto, req.user.id);
  }

  @Delete(':id/members/:userId')
  removeMember(@Param('id') id: string, @Param('userId') userId: string, @Request() req: AuthedRequest) {
    return this.projectsService.removeMember(id, userId, req.user.id);
  }
}