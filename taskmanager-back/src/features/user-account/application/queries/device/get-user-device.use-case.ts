import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { DeviceQueryRepository } from '../../../infrastructure/query/device.query-repository';
import { DeviceViewDto } from '../../../api/view-dto/device.view-dto';

export class GetUserDeviceQuery {
    constructor(public readonly id: number) {}
}

@QueryHandler(GetUserDeviceQuery)
export class GetUserDeviceUseCase implements IQueryHandler<GetUserDeviceQuery> {
    constructor(private readonly deviceQueryRepository: DeviceQueryRepository) {}

    async execute(query: GetUserDeviceQuery): Promise<DeviceViewDto[]> {
        return await this.deviceQueryRepository.findAllByUserId(query.id);
    }
}