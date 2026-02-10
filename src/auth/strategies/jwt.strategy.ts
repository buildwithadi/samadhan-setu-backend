import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(configService: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey:
        configService.get<string>('JWT_SECRET') || 'fallback_secret_key',
    });
  }

  // This method runs if the token is valid.
  async validate(payload: any) {
    // UPDATE: We extract 'department' and add it to req.user
    return {
      userId: payload.sub,
      email: payload.email,
      role: payload.role,
      district: payload.district,
      department: payload.department,
    };
  }
}
