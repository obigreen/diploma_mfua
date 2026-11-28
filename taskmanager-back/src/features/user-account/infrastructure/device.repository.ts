import {Device} from "../domain/device";
import {InjectRepository} from "@nestjs/typeorm";
import {Repository} from "typeorm";

export class DeviceRepository {
    constructor(
        @InjectRepository(Device)
        private readonly repository: Repository<Device>,
    ) {}

    async findByDeviceId(id: number): Promise<Device | null> {
        return await this.repository
            .createQueryBuilder('device')
            .leftJoinAndSelect('device.user', 'user')
            .where('device.id = :id', { id })
            .getOne();
    }

    async save(device: Device): Promise<Device> {
        return await this.repository.save(device);
    }

    async deleteByDeviceId(id: number): Promise<void> {
        await this.repository
            .createQueryBuilder()
            .delete()
            .from(Device)
            .where('id = :id', { id })
            .execute();
    }

    async deleteAllDevicesExceptCurrent(userId: number, currentDeviceId: number): Promise<void> {
        await this.repository
            .createQueryBuilder()
            .delete()
            .from(Device)
            .where('user.id = :userId', { userId })
            .andWhere('id != :currentDeviceId', { currentDeviceId })
            .execute();
    }
}