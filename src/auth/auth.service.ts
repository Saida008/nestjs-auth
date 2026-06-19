// import { Injectable, BadRequestException } from '@nestjs/common';
// import * as bcrypt from 'bcrypt';
// import { JwtService } from '@nestjs/jwt';

// @Injectable()
// export class AuthService {
//   constructor(private jwtService: JwtService) {}

//   private users = [];

//   async register(email: string, password: string) {
//     const exists = this.users.find(u => u.email === email);

//     if (exists) {
//       throw new BadRequestException('User already exists');
//     }

//     const hash = await bcrypt.hash(password, 10);

//     this.users.push({ id: Date.now(), email, password: hash });

//     return { message: 'Registered' };
//   }

//   async login(email: string, password: string) {
//     const user = this.users.find(u => u.email === email);

//     if (!user) {
//       throw new BadRequestException('User not found');
//     }

//     const check = await bcrypt.compare(password, user.password);

//     if (!check) {
//       throw new BadRequestException('Wrong password');
//     }

//     return {
//       access_token: this.jwtService.sign({
//         id: user.id,
//         email: user.email,
//       }),
//     };
//   }
// }
import { ConflictException, Injectable, UnauthorizedException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { User } from "../users/entities/users.entity";
import { Repository } from "typeorm";
import { RegisterDto } from "./dto/register.dto";
import { LoginDto } from "./dto/login.dto";
import * as bcrypt from "bcrypt";
import { JwtService } from "@nestjs/jwt";

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto): Promise<{ message: string }> {
    const existing = await this.userRepo.findOneBy({ email: dto.email });

    if (existing) {
      throw new ConflictException("Bu email allaqachon ro‘yxatdan o‘tgan");
    }

    const hashed = await bcrypt.hash(dto.password, 10);

    const user = this.userRepo.create({
      ...dto,
      password: hashed,
    });

    await this.userRepo.save(user);

    return { message: "Muvaffaqiyatli ro‘yxatdan o‘tdingiz" };
  }

  async login(dto: LoginDto): Promise<{ access_token: string }> {
    const user = await this.userRepo.findOneBy({ email: dto.email });

    if (!user) {
      throw new UnauthorizedException("Email yoki parol noto‘g‘ri");
    }

    const isMatch = await bcrypt.compare(dto.password, user.password);

    if (!isMatch) {
      throw new UnauthorizedException("Email yoki parol noto‘g‘ri");
    }

    const payload = {
      sub: user.id,
      email: user.email,
    };

    return {
      access_token: this.jwtService.sign(payload),
    };
  }
}
