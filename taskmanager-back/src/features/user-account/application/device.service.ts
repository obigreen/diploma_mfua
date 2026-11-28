import { Injectable } from '@nestjs/common';
import {DeviceRepository} from "../infrastructure/device.repository";
import {Device} from "../domain/device";
import {LoginUserDto} from "../api/input-dto/login-user.dto";
import {User} from "../domain/user";
import {UnauthorizedDomainException} from "../../../exeptions/domain-exceptions";

@Injectable()
export class DeviceService {
    constructor(private readonly deviceRepository: DeviceRepository) {}

    async createSession(dto: LoginUserDto, user: User, ip: string, name: string): Promise<Device> {
        const device: Device = new Device();
        device.ip = ip;
        device.user = user;
        device.name = name;
        device.last_active_date = null;
        device.expires_at = null;

        return this.deviceRepository.save(device);
    }

    async checkSessionDevice(userId: number, deviceId: number, exp: number): Promise<Device> {
        // Проверяем, существует ли сессия
        const device: Device | null = await this.deviceRepository.findByDeviceId(deviceId);
        if (!device || device.user.id !== userId) {
            throw new UnauthorizedDomainException('Session not found or mismatched');
        }

        // Проверяем, что exp из базы данных соответствует exp из токена
        const sessionExpiresAt: number = device.expires_at.getTime();
        if (exp * 1000 !== sessionExpiresAt) {
            throw new UnauthorizedDomainException('Refresh token has expired or is invalid');
        }

        return device;
    }

    async findSessionByDeviceId(deviceId: number): Promise<Device> {
        const device: Device | null = await this.deviceRepository.findByDeviceId(deviceId);
        if (!device) {
            throw new UnauthorizedDomainException('Session not found or mismatched');
        }

        return device;
    }

    async updateDates(device: Device, lastActiveDate: Date, expiresAt: Date): Promise<void> {
        device.last_active_date = lastActiveDate;
        device.expires_at = expiresAt;

        await this.deviceRepository.save(device);
    }

    async deleteSessionDeviceByDeviceId(deviceId: number): Promise<void> {
        const device: Device = await this.findSessionByDeviceId(deviceId);
        await this.deviceRepository.deleteByDeviceId(device.id);
    }
}
