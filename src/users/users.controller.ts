import {
  Controller,
  Get,
  UseGuards,
  Request,
  Param,
  NotFoundException,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { AuthGuard } from '@nestjs/passport';
import { UserDocument } from './schemas/user.schema';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // GET http://localhost:3000/users/profile
  @UseGuards(AuthGuard('jwt'))
  @Get('profile')
  async getProfile(@Request() req) {
    const user = await this.usersService.findById(req.user.userId);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const { passwordHash, ...result } = (user as UserDocument).toObject();
    return result;
  }

  // NEW: GET http://localhost:3000/users/role/HEAD_DEPT
  // Fetch all officials of a specific type
  @UseGuards(AuthGuard('jwt'))
  @Get('role/:role')
  async getUsersByRole(@Param('role') role: string) {
    const users = await this.usersService.findAllByRole(role);

    // Return list without passwords (Security Best Practice)
    return users.map((user) => {
      const { passwordHash, ...result } = user.toObject();
      return result;
    });
  }
}
