import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { getRepositoryToken } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { Admin } from './admin.entity';
import { AdminService } from './admin.service';

describe('AdminService', () => {
  let service: AdminService;
  const adminRepo = {
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
  };
  const config = {
    get: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AdminService,
        { provide: getRepositoryToken(Admin), useValue: adminRepo },
        { provide: JwtService, useValue: {} },
        { provide: ConfigService, useValue: config },
      ],
    }).compile();

    service = module.get<AdminService>(AdminService);
  });

  it('requires admin credentials before creating the default account', async () => {
    config.get.mockReturnValue(undefined);

    await expect(service.ensureDefaultAdmin()).rejects.toThrow(
      'ADMIN_USERNAME and ADMIN_PASSWORD must be configured',
    );
    expect(adminRepo.findOne).not.toHaveBeenCalled();
  });
});
