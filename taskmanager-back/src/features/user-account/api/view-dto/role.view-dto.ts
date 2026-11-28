import {ApiProperty} from "@nestjs/swagger";
import {Role} from "../../domain/role";

export class RoleViewDto {
    @ApiProperty({
        description: 'Unique identifier of the role.',
        example: 1
    })
    id: number;

    @ApiProperty({
        description: 'The name of the role (e.g., ADMIN, USER, SUPER_ADMIN).',
        example: 'admin'
    })
    name: string;

    @ApiProperty({
        description: 'A brief description of the role, explaining its purpose or permissions.',
        example: 'Administrator role with full access to the system.'
    })
    description: string;

    @ApiProperty({
        description: 'The date and time when the role was created.',
        example: '2025-01-21T10:00:00.000Z'
    })
    createdAt: Date;

    static mapToView(role: Role): RoleViewDto {
        const roleViewDto: RoleViewDto = new RoleViewDto();

        roleViewDto.id = role.id;
        roleViewDto.name = role.name;
        roleViewDto.description = role.description;
        roleViewDto.createdAt = role.created_at;

        return roleViewDto;
    }
}