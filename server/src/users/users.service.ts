import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './user.entity';

export interface PublicUser {
  id: string;
  name: string;
  email: string;
}

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private readonly userModel: Model<UserDocument>) {}

  async create(name: string, email: string, password: string): Promise<UserDocument> {
    const existing = await this.userModel.findOne({ email: email.toLowerCase() }).exec();
    if (existing) {
      throw new ConflictException('Email is already registered');
    }
    return this.userModel.create({ name, email, password });
  }

  findByEmail(email: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ email: email.toLowerCase() }).exec();
  }

  async findById(id: string): Promise<UserDocument> {
    const user = await this.userModel.findById(id).exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async findAll(): Promise<PublicUser[]> {
    const users = await this.userModel.find().sort({ name: 1 }).exec();
    return users.map((user) => this.toPublicUser(user));
  }

  toPublicUser(user: UserDocument): PublicUser {
    return { id: user._id.toString(), name: user.name, email: user.email };
  }
}