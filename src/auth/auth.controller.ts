import {
  Controller,
  Post,
  Body,
  Get,
  UseGuards,
  Request,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthGuard } from '@nestjs/passport';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  // POST http://localhost:3000/auth/register
  @Post('register')
  async register(@Body() body: any) {
    return this.authService.register(body);
  }

  // POST http://localhost:3000/auth/login
  @Post('login')
  async login(@Body() body: any) {
    return this.authService.login(body);
  }

  // GET http://localhost:3000/auth/profile (Protected Route Test)
  @UseGuards(AuthGuard('jwt'))
  @Get('profile')
  getProfile(@Request() req) {
    return req.user;
  }
}
