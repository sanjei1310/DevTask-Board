import { Controller, Get, Request, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { UsersService } from './users.service';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  async findAll() {
    return { users: await this.usersService.findAll() };
  }

  @Get('me')
  async me(@Request() req: { user: { id: string; email: string } }) {
    const user = await this.usersService.findById(req.user.id);
    return { user: this.usersService.toPublicUser(user) };
  }
}
