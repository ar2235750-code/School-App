import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly prisma: PrismaService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET || 'school_platform_jwt_secret_key_2026_super_secure_production_ready',
    });
  }

  async validate(payload: any) {
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      include: {
        teacherProfile: {
          include: {
            subjectAssignments: {
              include: { class: true, section: true, subject: true },
            },
            classTeacherAssignments: {
              include: { class: true, section: true },
            },
          },
        },
        studentProfile: {
          include: { class: true, section: true },
        },
        parentProfile: {
          include: {
            children: {
              include: {
                student: {
                  include: {
                    user: true,
                    class: true,
                    section: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedException('User account is inactive or not found');
    }

    return user;
  }
}
