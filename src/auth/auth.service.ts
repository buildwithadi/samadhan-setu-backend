import {
  Injectable,
  UnauthorizedException,
  ConflictException,
} from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UserDocument } from '../users/schemas/user.schema';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  // 1. REGISTER LOGIC
  async register(userData: any) {
    // Check if user already exists
    const existingUser = await this.usersService.findByEmail(userData.email);
    if (existingUser) {
      throw new ConflictException('Email already exists');
    }

    // Hash the password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(userData.password, salt);

    // Create the user in MongoDB
    // Note: If userData contains 'department', it is saved automatically here
    const newUser = (await this.usersService.create({
      ...userData,
      passwordHash,
    })) as UserDocument;

    return {
      message: 'User registered successfully',
      userId: newUser._id,
      email: newUser.email,
    };
  }

  // 2. LOGIN LOGIC
  async login(credentials: { email: string; password: string }) {
    // Find user
    const user = (await this.usersService.findByEmail(
      credentials.email,
    )) as UserDocument;

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Compare passwords
    const isMatch = await bcrypt.compare(
      credentials.password,
      user.passwordHash,
    );
    if (!isMatch) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Generate JWT Token
    // UPDATE: We now include 'department' in the payload
    const payload = {
      sub: user._id,
      email: user.email,
      role: user.role,
      district: user.district,
      department: user.department, // <--- Critical for RBAC
    };

    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        district: user.district,
        department: user.department,
      },
    };
  }
}
