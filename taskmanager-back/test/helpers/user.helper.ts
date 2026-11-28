import jwt from 'jsonwebtoken';
import { User } from '../../src/features/user-account/domain/user';
import { Role } from '../../src/features/user-account/domain/role';
import { Repository } from 'typeorm';
import { Board } from '../../src/features/board/domain/board';
import { BoardColumn } from '../../src/features/board/domain/board-column';
import { BoardMember } from '../../src/features/board/domain/board-member';
import { DeviceRepository } from '../../src/features/user-account/infrastructure/device.repository';
import { Device } from '../../src/features/user-account/domain/device';

export async function createRole(roleRepository: Repository<Role>, name: string, description: string): Promise<Role> {
  return await roleRepository.save({ name, description });
}

export async function createUser(
  userRepository: Repository<User>,
  username: string,
  email: string,
  passwordHash: string,
  com: string, password123: string, role: Role): Promise<User> {
  return await userRepository.save({ username, email, password_hash: passwordHash, role });
}

export function generateAccessToken(userId: number, username: string, roleName: string): string {
  return jwt.sign({ id: userId, username, roleName }, process.env.ACCESS_TOKEN_SECRET, {
    expiresIn: '1h'
  });
}

export async function createBoard(
  boardRepository: Repository<Board>,
  title: string,
  description: string,
  user: User
): Promise<Board> {
  const board = new Board();
  board.title = title;
  board.description = description;
  board.user = user;

  return await boardRepository.save(board);
}

export async function createColumn(
  boardColumnRepository: Repository<BoardColumn>,
  title: string,
  description: string,
  board: Board
): Promise<BoardColumn> {
  const boardColumn = new BoardColumn();
  boardColumn.board = board;
  boardColumn.title = title;
  boardColumn.order = 1;

  return await boardColumnRepository.save(boardColumn);
}

export async function createMember(
  boardMemberRepository: Repository<BoardMember>,
  board: Board,
  user: User
): Promise<BoardMember> {
  const boardMember: BoardMember = new BoardMember();
  boardMember.board = board;
  boardMember.user = user;

  return await boardMemberRepository.save(boardMember);
}

export async function createTestDevices(deviceRepository: Repository<Device>, user: User, count: number): Promise<Device[]> {
  const devices: Device[] = [];

  for (let i = 0; i < count; i++) {
    const device: Device = deviceRepository.create({
      ip: `192.168.1.${i + 1}`,
      user: user,
      name: `Test Device ${i + 1}`,
      last_active_date: new Date(),
      expires_at: null
    });

    await deviceRepository.save(device);
    devices.push(device);
  }

  return devices;
}
