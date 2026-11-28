import jwt from 'jsonwebtoken';
import { User } from '../../src/features/user-account/domain/user';
import { Role } from '../../src/features/user-account/domain/role';
import { Repository } from 'typeorm';
import { Board } from '../../src/features/board/domain/board';
import { BoardColumn } from '../../src/features/board/domain/board-column';
import { InviteLink } from '../../src/features/board/domain/invite-link';
import { randomUUID } from 'crypto';
import { BoardCard, CardPriorityType } from '../../src/features/board/domain/board-card';
import { CreateBoardCardDto } from '../../src/features/board/api/input-dto/board-card/create-board-card.dto';
import { BoardCardMember } from '../../src/features/board/domain/board-card-member';
import { BoardCardComment } from '../../src/features/board/domain/board-card-comment';
import { BoardMember } from '../../src/features/board/domain/board-member';

// Функция для создания роли
export async function createRole(roleRepository: Repository<Role>, name: string, description: string): Promise<Role> {
  return await roleRepository.save({ name, description });
}

// Функция для создания пользователя
export async function createUser(userRepository: Repository<User>, firstName, lastName, username: string, email: string, passwordHash: string,
                                 role: Role): Promise<User> {
  return await userRepository.save({ first_name: firstName, last_name: lastName, username, email, password_hash: passwordHash, role });
}

// Функция для генерации accessToken
export function generateAccessToken(userId: number, username: string, roleName: string): string {
  return jwt.sign({ id: userId, username, roleName }, process.env.ACCESS_TOKEN_SECRET, {
    expiresIn: '1h'
  });
}

// Функция для создания доски
export async function createBoard(boardRepository: Repository<Board>, title: string, description: string, user: User): Promise<Board> {
  const board: Board = new Board();
  board.title = title;
  board.description = description;
  board.user = user;

  return await boardRepository.save(board);
}

export async function createColumn(boardColumnRepository: Repository<BoardColumn>, title: string, board: Board): Promise<BoardColumn> {
  const boardColumn: BoardColumn = new BoardColumn();
  boardColumn.board = board;
  boardColumn.title = title;
  boardColumn.order = 1;

  return await boardColumnRepository.save(boardColumn);
}

// Функция для создания ссылки-приглашения на доску
export async function createInviteLink(inviteLinkRepository: Repository<InviteLink>, board: Board,
                                       isExpired: boolean = false): Promise<InviteLink> {
  const inviteLink: InviteLink = new InviteLink();
  inviteLink.board = board;
  inviteLink.invite_code = randomUUID();
  inviteLink.expiration_date = new Date(isExpired ? (Date.now() - 7) : (Date.now() + 7 * 24 * 60 * 60 * 1000));

  return await inviteLinkRepository.save(inviteLink);
}

// Функция для создания карточки
export async function createBoardCard(boardCardRepository: Repository<BoardCard>, dto, user: User): Promise<BoardCard> {
  const boardCard: BoardCard = new BoardCard();
  boardCard.board_column = dto.boardColumn;
  boardCard.user = user;
  boardCard.title = dto.title;
  boardCard.description = dto.description;
  boardCard.order = dto.order;
  boardCard.priority = dto.priority;
  boardCard.due_date = dto.dueDate;

  return await boardCardRepository.save(boardCard);
}

// Функция для создания участника карточки
export async function createBoardCardMember(boardCardMemberRepository: Repository<BoardCardMember>, boardCard, user: User): Promise<BoardCardMember> {
  const boardCardMember: BoardCardMember = new BoardCardMember();
  boardCardMember.board_card = boardCard;
  boardCardMember.user = user;
  boardCardMember.joined_at = new Date();

  return await boardCardMemberRepository.save(boardCardMember);
}

// Функция для создания участника доски
export async function createBoardMember(boardMemberRepository: Repository<BoardMember>, board, user: User): Promise<BoardMember> {
  const boardMember: BoardMember = new BoardMember();
  boardMember.board = board;
  boardMember.user = user;
  boardMember.joined_at = new Date();

  return await boardMemberRepository.save(boardMember);
}

// Функция для создания участника карточки
export async function createBoardCardComment(boardCardCommentRepository: Repository<BoardCardComment>, dto, creator): Promise<BoardCardComment> {
  const boardCardComment: BoardCardComment = new BoardCardComment();
  boardCardComment.board_card = dto.boardCard;
  boardCardComment.user = creator;
  boardCardComment.text = dto.text;

  return await boardCardCommentRepository.save(boardCardComment);
}
