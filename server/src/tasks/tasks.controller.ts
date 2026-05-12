import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Request, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskStatusDto } from './dto/update-task-status.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { TasksService } from './tasks.service';

type AuthedRequest = { user: { id: string; email: string } };

@Controller('tasks')
@UseGuards(JwtAuthGuard)
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Get()
  async findByProject(@Query('projectId') projectId: string, @Request() req: AuthedRequest) {
    return { tasks: await this.tasksService.findByProject(projectId, req.user.id) };
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @Request() req: AuthedRequest) {
    return { task: await this.tasksService.findOne(id, req.user.id) };
  }

  @Post()
  async create(@Body() dto: CreateTaskDto, @Request() req: AuthedRequest) {
    return { task: await this.tasksService.create(dto, req.user.id) };
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() dto: UpdateTaskDto, @Request() req: AuthedRequest) {
    return { task: await this.tasksService.update(id, dto, req.user.id) };
  }

  @Patch(':id/status')
  async updateStatus(@Param('id') id: string, @Body() dto: UpdateTaskStatusDto, @Request() req: AuthedRequest) {
    return { task: await this.tasksService.updateStatus(id, dto, req.user.id) };
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Request() req: AuthedRequest) {
    return this.tasksService.remove(id, req.user.id);
  }
}
