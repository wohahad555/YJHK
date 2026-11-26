import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { Admin } from './admin.entity';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(Admin)
    private readonly adminRepo: Repository<Admin>,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
  ) {}

  async ensureDefaultAdmin() {
    const username = this.config.get<string>('ADMIN_USERNAME');
    const password = this.config.get<string>('ADMIN_PASSWORD');
    if (!username || !password) {
      throw new Error(
        'ADMIN_USERNAME and ADMIN_PASSWORD must be configured before admin login',
      );
    }

    const existing = await this.adminRepo.findOne({ where: { username } });
    if (existing) return;

    const hash = await bcrypt.hash(password, 10);
    const admin = this.adminRepo.create({ username, password: hash });
    await this.adminRepo.save(admin);
  }

  async login(dto: LoginDto) {
    await this.ensureDefaultAdmin();
    const admin = await this.adminRepo.findOne({
      where: { username: dto.username },
    });
    if (!admin) {
      throw new UnauthorizedException('用户名或密码错误');
    }

    const ok = await bcrypt.compare(dto.password, admin.password);
    if (!ok) {
      throw new UnauthorizedException('用户名或密码错误');
    }

    const token = await this.jwtService.signAsync({
      sub: admin.id,
      username: admin.username,
    });

    return {
      token,
      username: admin.username,
    };
  }

  async validateById(id: number) {
    return this.adminRepo.findOne({ where: { id } });
  }

  getProfile(user: { id: number; username: string }) {
    return { id: user.id, username: user.username };
  }

  async changePassword(
    userId: number,
    oldPassword: string,
    newPassword: string,
  ) {
    const admin = await this.adminRepo.findOne({ where: { id: userId } });
    if (!admin) {
      throw new UnauthorizedException('账号不存在');
    }
    const ok = await bcrypt.compare(oldPassword, admin.password);
    if (!ok) {
      throw new BadRequestException('原密码不正确');
    }
    admin.password = await bcrypt.hash(newPassword, 10);
    await this.adminRepo.save(admin);
    return { ok: true };
  }
}
