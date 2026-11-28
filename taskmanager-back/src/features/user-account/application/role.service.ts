import { Injectable } from '@nestjs/common';
import {RoleRepository} from "../infrastructure/role.repository";
import {Role, RoleType} from "../domain/role";
import {BadRequestDomainException} from "../../../exeptions/domain-exceptions";

@Injectable()
export class RoleService {
    constructor(private roleRepository: RoleRepository) {}

    async doesExistsWithName(name: RoleType): Promise<void> {
        const doesRoleExists: Role | null = await this.roleRepository.findByName(name);
        if (doesRoleExists) {
            throw new BadRequestDomainException(`Role with the name '${name}' is already exist`, 'name');
        }
    }

}
