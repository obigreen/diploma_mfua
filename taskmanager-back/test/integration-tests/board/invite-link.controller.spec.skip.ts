import { Test, TestingModule } from '@nestjs/testing';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { InviteLinkController } from '../../../src/features/board/api/invite-link.controller';
import { InviteLinkViewDto } from '../../../src/features/board/api/view-dto/invite-link.view-dto';
import { GetInviteLinkQuery } from '../../../src/features/board/application/queries/invite-link/get-invite-link.useCase';
import { CustomRequest } from '../../../src/features/user-account/interfaces/custom-request.interface';
import { GenerateInviteLinkCommand } from '../../../src/features/board/application/commands/invite-link/generate-invite-link.useCase';
import { ConfirmInvitationCommand } from '../../../src/features/board/application/commands/board-member/confirm-invitation.useCase';
import { DeleteInviteLinkCommand } from '../../../src/features/board/application/commands/invite-link/delete-invite-link.useCase';

describe('InviteLinkController', () => {
  let inviteLinkController: InviteLinkController;
  let queryBus: QueryBus;
  let commandBus: CommandBus;

  beforeEach(async () => {
    const mockQueryBus = {
      execute: jest.fn()
    };

    const mockCommandBus = {
      execute: jest.fn()
    };

    const app: TestingModule = await Test.createTestingModule({
      controllers: [InviteLinkController],
      providers: [
        {
          provide: QueryBus,
          useValue: mockQueryBus
        },
        {
          provide: CommandBus,
          useValue: mockCommandBus
        }
      ]
    }).compile();

    inviteLinkController = app.get<InviteLinkController>(InviteLinkController);
    queryBus = app.get<QueryBus>(QueryBus);
    commandBus = app.get<CommandBus>(CommandBus);
  });

  describe('getInviteLink', () => {
    it('should return an invite link view DTO', async () => {
      const boardId: number = 1;
      const userId: number = 2;

      // Мокируем возвращаемое значение для queryBus.execute
      const mockInviteLinkViewDto: InviteLinkViewDto = {
        inviteLink: 'https://example.com/board/confirm-invitation?invite-code=3f98b8c0-5c5d-4a2e-b64e-92ad65432112'
      };

      jest.spyOn(queryBus, 'execute').mockResolvedValueOnce(mockInviteLinkViewDto);

      // Вызываем тестируемый метод и передаем аргументы
      const result: InviteLinkViewDto = await inviteLinkController.getInviteLink(boardId, {
        user: { userId }
      } as CustomRequest);

      // Проверяем, что queryBus.execute был вызван с правильным Query
      expect(queryBus.execute).toHaveBeenCalledWith(new GetInviteLinkQuery(boardId, userId));

      // Проверяем, что результат соответствует ожидаемым данным
      expect(result).toEqual(mockInviteLinkViewDto);
    });

    it('should throw an error if QueryBus fails', async () => {
      const boardId: number = 1;
      const userId: number = 2;

      jest.spyOn(queryBus, 'execute').mockRejectedValueOnce(new Error('Database error'));

      await expect(inviteLinkController.getInviteLink(boardId, { user: { userId } } as CustomRequest)).rejects.toThrow(
        'Database error'
      );

      expect(queryBus.execute).toHaveBeenCalledWith(new GetInviteLinkQuery(boardId, userId));
    });
  });

  describe('generateInviteLink', () => {
    it('should create an invite link successfully', async () => {
      const boardId: number = 1;
      const userId: number = 2;

      const mockInviteLinkDto: InviteLinkViewDto = {
        inviteLink: 'https://example.com/board/confirm-invitation?invite-code=123e4567-e89b-12d3-a456-426614174000'
      };

      jest.spyOn(commandBus, 'execute').mockResolvedValueOnce(mockInviteLinkDto);

      const result: InviteLinkViewDto = await inviteLinkController.generateInviteLink(boardId, {
        user: { userId }
      } as CustomRequest);

      expect(commandBus.execute).toHaveBeenCalledWith(new GenerateInviteLinkCommand(boardId, userId));
      expect(result).toEqual(mockInviteLinkDto);
    });

    it('should throw an error if CommandBus fails', async () => {
      const boardId: number = 1;
      const userId: number = 2;

      jest.spyOn(commandBus, 'execute').mockRejectedValueOnce(new Error('Creation failed'));

      await expect(
        inviteLinkController.generateInviteLink(boardId, { user: { userId } } as CustomRequest)
      ).rejects.toThrow('Creation failed');

      expect(commandBus.execute).toHaveBeenCalledWith(new GenerateInviteLinkCommand(boardId, userId));
    });
  });

  describe('confirmInvitation', () => {
    it('should confirm an invitation successfully', async () => {
      const userId: number = 2;
      const inviteCode: string = '123e4567-e89b-12d3-a456-426614174000';

      const mockConfirmResponse = { boardId: 1 };

      jest.spyOn(commandBus, 'execute').mockResolvedValueOnce(mockConfirmResponse);

      const result = await inviteLinkController.confirmInvitation({ inviteCode }, {
        user: { userId }
      } as CustomRequest);

      expect(commandBus.execute).toHaveBeenCalledWith(new ConfirmInvitationCommand({ inviteCode }, userId));
      expect(result).toEqual(mockConfirmResponse);
    });

    it('should throw an error if CommandBus fails', async () => {
      const userId: number = 2;
      const inviteCode: string = '123e4567-e89b-12d3-a456-426614174000';

      jest.spyOn(commandBus, 'execute').mockRejectedValueOnce(new Error('Invalid invite code'));

      await expect(
        inviteLinkController.confirmInvitation({ inviteCode }, { user: { userId } } as CustomRequest)
      ).rejects.toThrow('Invalid invite code');

      expect(commandBus.execute).toHaveBeenCalledWith(new ConfirmInvitationCommand({ inviteCode }, userId));
    });
  });

  describe('deleteInviteLink', () => {
    it('should delete an invite link successfully', async () => {
      const boardId: number = 1;
      const userId: number = 2;

      jest.spyOn(commandBus, 'execute').mockResolvedValueOnce(undefined);

      await inviteLinkController.deleteInviteLink(boardId, { user: { userId } } as CustomRequest);

      expect(commandBus.execute).toHaveBeenCalledWith(new DeleteInviteLinkCommand(boardId, userId));
    });

    it('should throw an error if CommandBus fails', async () => {
      const boardId: number = 1;
      const userId: number = 2;

      jest.spyOn(commandBus, 'execute').mockRejectedValueOnce(new Error('Deletion failed'));

      await expect(
        inviteLinkController.deleteInviteLink(boardId, { user: { userId } } as CustomRequest)
      ).rejects.toThrow('Deletion failed');

      expect(commandBus.execute).toHaveBeenCalledWith(new DeleteInviteLinkCommand(boardId, userId));
    });
  });
});
