import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { InviteLink } from '../domain/invite-link';

export class InviteLinkRepository {
  constructor(
    @InjectRepository(InviteLink)
    private readonly repository: Repository<InviteLink>
  ) {}

  async save(inviteLink: InviteLink): Promise<InviteLink> {
    return await this.repository.save(inviteLink);
  }

  async findByBoardId(id: number): Promise<InviteLink | null> {
    return await this.repository
      .createQueryBuilder('invite_link')
      .leftJoinAndSelect('invite_link.board', 'board')
      .where('board.id = :id', { id })
      .getOne();
  }

  async findByInviteCode(code: string): Promise<InviteLink | null> {
    return await this.repository
      .createQueryBuilder('invite_link')
      .leftJoinAndSelect('invite_link.board', 'board')
      .where('invite_link.invite_code = :code', { code })
      .getOne();
  }

  async delete(id: number): Promise<void> {
    await this.repository.delete(id);
  }
}
