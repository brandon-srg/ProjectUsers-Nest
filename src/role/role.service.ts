import { Injectable, NotFoundException } from '@nestjs/common';
import { RoleRepository } from './role.repository';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { FindRolesDto } from './dto/find-roles.dto';

@Injectable()
export class RoleService {
  constructor(private readonly roleRepository: RoleRepository) {}

  async create(createRoleDto: CreateRoleDto) {
    return await this.roleRepository.createRole(createRoleDto);
  }

  async findAll(filters: FindRolesDto) {
    return await this.roleRepository.findAll(filters);
  }

  async findOne(id: number) {
    const role = await this.roleRepository.findById(id);
    if (!role) {
      throw new NotFoundException(`Rol con id ${id} no encontrado`);
    }
    return role;
  }

  async update(id: number, updateRoleDto: UpdateRoleDto) {
    await this.findOne(id);
    return await this.roleRepository.updateRole(id, updateRoleDto);
  }

  async toggleStatus(id: number) {
    const role = await this.findOne(id);
    return await this.roleRepository.toggleStatus(id, role.status);
  }
}
