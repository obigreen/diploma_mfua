import { Module } from '@nestjs/common';
import { BoardController } from './api/board.controller';
import { BoardService } from './application/board.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CqrsModule } from '@nestjs/cqrs';
import { BoardMember } from './domain/board-member';
import { BoardColumn } from './domain/board-column';
import { BoardCard } from './domain/board-card';
import { BoardCardMember } from './domain/board-card-member';
import { Board } from './domain/board';
import { BoardQueryRepository } from './infrastructure/query/board.query-repository';
import { BoardRepository } from './infrastructure/board.repository';
import { CreateBoardUseCase } from './application/commands/board/create-board.useCase';
import { GetBoardUseCase } from './application/queries/board/get-board.useCase';
import { UserRepository } from '../user-account/infrastructure/user.repository';
import { User } from '../user-account/domain/user';
import { DeleteBoardUseCase } from './application/commands/board/delete-board-use.case';
import { GetAllBoardsUseCase } from './application/queries/board/get-all-boards.useCase';
import { UpdateBoardUseCase } from './application/commands/board/update-board.useCase';
import { GenerateInviteLinkUseCase } from './application/commands/invite-link/generate-invite-link.useCase';
import { InviteLink } from './domain/invite-link';
import { ConfirmationService } from '../../utils/confirmation.service';
import { InviteLinkRepository } from './infrastructure/invite-link.repository';
import { BoardMemberRepository } from './infrastructure/board-member.repository';
import { ConfirmInvitationUseCase } from './application/commands/board-member/confirm-invitation.useCase';
import { BoardMemberController } from './api/board-member.controller';
import { BoardMemberService } from './application/board-member.service';
import { BoardMemberQueryRepository } from './infrastructure/query/board-member.query-repository';
import { GetAllBoardMembersUseCase } from './application/queries/board-member/get-all-board-members.useCase';
import { GetBoardMemberUseCase } from './application/queries/board-member/get-board-member.useCase';
import { DeleteBoardMemberUseCase } from './application/commands/board-member/delete-board-member.useCase';
import { DeleteAllBoardMembersUseCase } from './application/commands/board-member/delete-all-board-members.useCase';
import { BoardColumnService } from './application/board-column.service';
import { BoardColumnRepository } from './infrastructure/board-column.repository';
import { BoardColumnQueryRepository } from './infrastructure/query/board-column.query-repository';
import { CreateBoardColumnUseCase } from './application/commands/board-column/create-board-column.useCase';
import { GetBoardColumnUseCase } from './application/queries/board-column/get-board-column.useCase';
import { GetBoardColumnsForSpecificBoardUseCase } from './application/queries/board-column/get-board-columns-for-specific-board.useCase';
import { UpdateBoardColumnUseCase } from './application/commands/board-column/update-board-column.useCase';
import { BoardColumnController } from './api/board-column.controller';
import { RestoreBoardColumnUseCase } from './application/commands/board-column/restore-board-column-use.case';
import { DeleteBoardColumnUseCase } from './application/commands/board-column/delete-board-column-use.case';
import { GetInviteLinkUseCase } from './application/queries/invite-link/get-invite-link.useCase';
import { DeleteInviteLinkUseCase } from './application/commands/invite-link/delete-invite-link.useCase';
import { InviteLinkController } from './api/invite-link.controller';
import { BoardCardController } from './api/board-card.controller';
import { BoardCardRepository } from './infrastructure/board-card.repository';
import { CreateBoardCardUseCase } from './application/commands/board-card/create-board-card.useCase';
import { GetBoardCardUseCase } from './application/queries/board-card/get-board-card.useCase';
import { BoardCardQueryRepository } from './infrastructure/query/board-card.query-repository';
import { GetAllBoardCardsUseCase } from './application/queries/board-card/get-all-board-cards.useCase';
import { UpdateBoardCardUseCase } from './application/commands/board-card/update-board-card.useCase';
import { DeleteBoardCardUseCase } from './application/commands/board-card/delete-board-card-use.case';
import { RestoreBoardCardUseCase } from './application/commands/board-card/restore-board-card-use.case';
import { BoardCardMemberController } from './api/board-card-member.controller';
import { BoardCardMemberRepository } from './infrastructure/board-card-member.repository';
import { BoardCardMemberQueryRepository } from './infrastructure/query/board-card-member.query-repository';
import { CreateBoardCardMemberUseCase } from './application/commands/board-card-member/create-board-card-member.useCase';
import { GetBoardCardMemberUseCase } from './application/queries/board-card-member/get-board-card-member.useCase';
import { GetAllBoardCardMembersUseCase } from './application/queries/board-card-member/get-all-board-card-members.useCase';
import { DeleteBoardCardMemberUseCase } from './application/commands/board-card-member/delete-board-card-member.useCase';
import { CreateBoardMemberUseCase } from './application/commands/board-member/create-board-member.useCase';
import { BoardCardSubscriber } from './domain/board-card-subscriber';
import { BoardCardSubscriberRepository } from './infrastructure/board-card-subscriber.repository';
import { BoardCardSubscriberQueryRepository } from './infrastructure/query/board-card-subscriber.query-repository';
import { BoardCardComment } from './domain/board-card-comment';
import { BoardCardCommentController } from './api/board-card-comment.controller';
import { BoardCardCommentRepository } from './infrastructure/board-card-comment.repository';
import { BoardCardCommentQueryRepository } from './infrastructure/query/board-card-comment.query-repository';
import { CreateBoardCardCommentUseCase } from './application/commands/board-card-comment/create-board-card-comment.useCase';
import { GetBoardCardCommentUseCase } from './application/queries/board-card-comment/get-board-card-member.useCase';
import { GetAllBoardCardCommentsUseCase } from './application/queries/board-card-comment/get-all-board-card-comments.useCase';
import { UpdateBoardCardCommentUseCase } from './application/commands/board-card-comment/update-board-card-comment.useCase';
import { DeleteBoardCardCommentUseCase } from './application/commands/board-card-comment/delete-board-card-comment.useCase';
import { ArchiveBoardUseCase } from './application/commands/board/archive-board-use.case';
import { RestoreBoardUseCase } from './application/commands/board/restore-board-use.case';
import { ArchiveBoardColumnUseCase } from './application/commands/board-column/archive-board-column-use.case';
import { GetBoardMemberByIdUseCase } from './application/queries/board-member/get-board-member-by-id.useCase';
import { BoardCardService } from './application/board-card.service';
import { ArchiveBoardCardUseCase } from './application/commands/board-card/archive-board-card-use.case';
import { UserAccountModule } from '../user-account/user-account.module';
import { BoardAction } from './domain/board-action';
import { BoardActionController } from './api/board-action.controller';
import { BoardActionService } from './application/board-action.service';
import { BoardActionRepository } from './infrastructure/board-action.repository';
import { BoardActionQueryRepository } from './infrastructure/query/board-action.query-repository';
import { BoardCardMemberService } from './application/board-card-member.service';
import { TimeTracking } from './domain/time-tracking';
import { CreateTimeTrackingUseCase } from './application/commands/time-tracking/create-time-tracking.useCase';
import { TimeTrackingController } from './api/time-tracking.controller';
import { TimeTrackingRepository } from './infrastructure/time-tracking.repository';
import { TimeTrackingQueryRepository } from './infrastructure/query/time-tracking.query-repository';
import { TimeTrackingService } from './application/time-tracking.service';
import { GetTotalTimeByBoardUseCase } from './application/queries/time-tracking/get-total-time-by-board-use.case';
import { GetTimeTrackingUseCase } from './application/queries/time-tracking/get-time-tracking.useCase';
import {
  GetTimeTrackingByUserAndBoardUseCase
} from './application/queries/time-tracking/get-time-trecking-by-user-and-card.useCase';
import { DeleteTimeTrackingUseCase } from './application/commands/time-tracking/delete-time-tracking.useCase';
import { GetBoardActionsUseCase } from './application/queries/board-action/get-board-actions.useCase';
import { UpdateTimeTrackingUseCase } from './application/commands/time-tracking/update-time-tracking.useCase';
import { GetTotalTimeByUserUseCase } from './application/queries/time-tracking/get-total-time-by-user-use.case';
import { GetAllTimeTrackingsUseCase } from './application/queries/time-tracking/get-all-time-trackings.useCase';

const useCases = [
  // board
  GetBoardUseCase,
  GetAllBoardsUseCase,
  CreateBoardUseCase,
  UpdateBoardUseCase,
  ArchiveBoardUseCase,
  RestoreBoardUseCase,
  DeleteBoardUseCase,
  // invite-link
  GetInviteLinkUseCase,
  GenerateInviteLinkUseCase,
  DeleteInviteLinkUseCase,
  ConfirmInvitationUseCase,
  // board-member
  GetAllBoardMembersUseCase,
  GetBoardMemberUseCase,
  GetBoardMemberByIdUseCase,
  CreateBoardMemberUseCase,
  DeleteBoardMemberUseCase,
  DeleteAllBoardMembersUseCase,
  // board-column
  CreateBoardColumnUseCase,
  GetBoardColumnUseCase,
  GetBoardColumnsForSpecificBoardUseCase,
  UpdateBoardColumnUseCase,
  RestoreBoardColumnUseCase,
  ArchiveBoardColumnUseCase,
  DeleteBoardColumnUseCase,
  // board-card
  GetBoardCardUseCase,
  GetAllBoardCardsUseCase,
  CreateBoardCardUseCase,
  UpdateBoardCardUseCase,
  ArchiveBoardCardUseCase,
  RestoreBoardCardUseCase,
  DeleteBoardCardUseCase,
  // board-card-member
  CreateBoardCardMemberUseCase,
  GetBoardCardMemberUseCase,
  GetAllBoardCardMembersUseCase,
  DeleteBoardCardMemberUseCase,
  // todo пока неактуально
  // board-card-subscriber
  // CreateBoardCardSubscriberUseCase,
  // GetBoardCardSubscriberUseCase,
  // GetAllBoardCardSubscribersUseCase,
  // comment
  CreateBoardCardCommentUseCase,
  GetBoardCardCommentUseCase,
  GetAllBoardCardCommentsUseCase,
  UpdateBoardCardCommentUseCase,
  DeleteBoardCardCommentUseCase,
  // time-tracking
  GetAllTimeTrackingsUseCase,
  GetTimeTrackingUseCase,
  GetTotalTimeByBoardUseCase,
  GetTimeTrackingByUserAndBoardUseCase,
  GetTotalTimeByUserUseCase,
  CreateTimeTrackingUseCase,
  UpdateTimeTrackingUseCase,
  DeleteTimeTrackingUseCase,
  // board-action
  GetBoardActionsUseCase
];

@Module({
  imports: [
    TypeOrmModule.forFeature([Board, BoardMember, BoardColumn, BoardCard,BoardCardMember,BoardCardSubscriber,BoardCardComment, InviteLink, User, BoardAction, TimeTracking]),
    CqrsModule,
    UserAccountModule,
  ],
  controllers: [
    BoardController,
    BoardColumnController,
    BoardMemberController,
    InviteLinkController,
    BoardCardController,
    BoardCardMemberController,
    // BoardCardSubscriberController,
    BoardCardCommentController,
    BoardActionController,
    TimeTrackingController
  ],
  providers: [
    ConfirmationService,
    BoardService,
    BoardColumnService,
    BoardCardService,
    BoardMemberService,
    BoardCardMemberService,
    TimeTrackingService,
    BoardRepository,
    BoardQueryRepository,
    UserRepository,
    InviteLinkRepository,
    BoardColumnRepository,
    BoardColumnQueryRepository,
    BoardMemberRepository,
    BoardMemberQueryRepository,
    BoardCardRepository,
    BoardCardQueryRepository,
    BoardCardMemberRepository,
    BoardCardMemberQueryRepository,
    BoardCardSubscriberRepository,
    BoardCardSubscriberQueryRepository,
    BoardCardCommentRepository,
    BoardCardCommentQueryRepository,
    BoardActionService,
    BoardActionRepository,
    BoardActionQueryRepository,
    TimeTrackingRepository,
    TimeTrackingQueryRepository,
    ...useCases
  ]
})
export class BoardModule {}
