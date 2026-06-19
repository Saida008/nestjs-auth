// import { Injectable, NotFoundException } from '@nestjs/common';
// import { UserCreateDTO } from './dto/user-create.dto';
// import { UserUpdateDTO } from './dto/user-update.dto';
// import { User } from './entities/users.entity';

// import { NotFoundException } from '@nestjs/common';

// @Injectable()
// export class UsersService {
//   private users: User[] = [];
//   private nextId = 1;

//   create(dto: UserCreateDTO) {
//     const user: User = {
//       id: this.nextId++,
//       ...dto,
//     };

//     this.users.push(user);
//     return user;
//   }

//   findAll(): User[] {
//     return this.users;
//   }

//   findById(id: number): User {
//     const user = this.users.find(el => el.id === id);

//     if (!user) {
//       throw new NotFoundException(`User ${id} not found`);
//     }

//     return user;
//   }

//   updateUser(id: number, dto: UserUpdateDTO): User {
//     const user = this.findById(id);
//     Object.assign(user, dto);
//     return user;
//   }

//   deleteUser(id: number) {
//     const index = this.users.findIndex(el => el.id === id);

//     if (index === -1) {
//       throw new NotFoundException(`User ${id} not found`);
//     }

//     this.users.splice(index, 1);

//     return {
//       message: `User ${id} deleted`,
//     };
//   }
// }

//   import { Injectable, NotFoundException } from '@nestjs/common';
// import { UserCreateDTO } from './dto/user-create.dto';
// import { UserUptadeDTO } from './dto/user-uptade.dto';
// import { User } from './users.entity';
// import { InjectRepository } from '@nestjs/typeorm';
// import { Repository } from 'typeorm';

// @Injectable()
// export class UsersService {
//   constructor(
//     @InjectRepository(User)
//     private readonly userRepo: Repository<User>,
//   ) {}

//   create(dto: UserCreateDTO): Promise<User> {
//     const user = this.userRepo.create(dto);
//     return this.userRepo.save(user);
//   }
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { User } from './entities/users.entity';
import { UserCreateDTO } from './dto/user-create.dto';
import { UserUpdateDTO } from './dto/user-update.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  create(dto: UserCreateDTO): Promise<User> {
    const user = this.userRepo.create(dto);
    return this.userRepo.save(user);
  }

  findAll(): Promise<User[]> {
    return this.userRepo.find();
  }

  async findById(id: number): Promise<User> {
    const user = await this.userRepo.findOneBy({ id });

    if (!user) {
      throw new NotFoundException(`User not found: ${id}`);
    }

    return user;
  }

  async updateUser(id: number, dto: UserUpdateDTO): Promise<User> {
    const user = await this.findById(id);
    Object.assign(user, dto);
    return this.userRepo.save(user);
  }

  async deleteUser(id: number) {
    const user = await this.findById(id);
    await this.userRepo.remove(user);
    return { message: `User id ${id} deleted` };
  }
}