import { createBoardCard, createRole, createUser, generateAccessToken } from './board.helper';
import { Role, RoleType } from '../../src/features/user-account/domain/role';
import { Repository } from 'typeorm';
import { User } from '../../src/features/user-account/domain/user';
import { Board } from '../../src/features/board/domain/board';
import { BoardMember } from '../../src/features/board/domain/board-member';
import { createBoard, createMember } from './user.helper';
import { BoardColumn } from '../../src/features/board/domain/board-column';
import { BoardCard, CardPriorityType } from '../../src/features/board/domain/board-card';
import { BoardCardMember } from '../../src/features/board/domain/board-card-member';
import { BoardCardComment } from '../../src/features/board/domain/board-card-comment';

// Создаем 3 основные роли
export async function createAllRoles(roleRepository: Repository<Role>) {
  const roleForSuperAdmin: Role = await createRole(roleRepository, RoleType.SUPER_ADMIN, 'главный администратор');
  const roleForAdmin: Role = await createRole(roleRepository, RoleType.ADMIN, 'администратор');
  const roleForUser: Role = await createRole(roleRepository, RoleType.USER, 'пользователь');

  return { roleForSuperAdmin, roleForAdmin, roleForUser };
}

// Создаем 3 пользователя для основных ролей
export async function createAllUsers(userRepository: Repository<User>, roleForSuperAdmin, roleForAdmin, roleForUser) {
  const superAdmin: User = await createUser(
    userRepository,
    'name',
    'last name',
    'super-admin',
    'super-admin@example.com',
    '$2b$10$eoUcPWnASqPjVAi2Kna1L.ZQtyXGJNZyM6/5JIkKDiRl3Y31mM.3O',
    roleForSuperAdmin
  );
  const admin: User = await createUser(
    userRepository,
    'name',
    'last name',
    'admin',
    'admin@example.com',
    '$2b$10$eoUcPWnASqPjVAi2Kna1L.ZQtyXGJNZyM6/5JIkKDiRl3Y31mM.3O',
    roleForAdmin
  );
  const user: User = await createUser(
    userRepository,
    'name',
    'last name',
    'user',
    'user@example.com',
    '$2b$10$eoUcPWnASqPjVAi2Kna1L.ZQtyXGJNZyM6/5JIkKDiRl3Y31mM.3O',
    roleForUser
  );

  return { superAdmin, admin, user };
}

// Генерируем токены для 3 пользователей
export async function generateAllAccessTokens(superAdmin: User, admin: User, user: User) {
  const accessTokenForSuperAdmin: string = generateAccessToken(
    superAdmin.id,
    superAdmin.username,
    superAdmin.role.name
  );
  const accessTokenForAdmin: string = generateAccessToken(admin.id, admin.username, admin.role.name);
  const accessTokenForUser: string = generateAccessToken(user.id, user.username, user.role.name);

  return { accessTokenForSuperAdmin, accessTokenForAdmin, accessTokenForUser };
}

// Создаем доску, где ее создатель сразу становится участником этой доски
export async function createTestBoard(
  boardRepository: Repository<Board>,
  boardMemberRepository: Repository<BoardMember>,
  admin: User
): Promise<{ createdBoard: Board; createdBoardMember: BoardMember }> {
  const createdBoard: Board = await createBoard(boardRepository, 'Test board', 'Test description for board', admin);
  const createdBoardMember: BoardMember = await createMember(boardMemberRepository, createdBoard, admin);

  return { createdBoard, createdBoardMember };
}

// Создаем колонки для доски
export async function createTestBoardColumns(
  boardColumnRepository: Repository<BoardColumn>,
  board: Board,
  columnCount = 5
) {
  const boardColumnsData = Array.from({ length: columnCount }, (_, i) => ({
    board: board,
    title: `column ${i + 1}`,
    description: `description for column ${i + 1}`,
    order: i + 1
  }));
  await Promise.all(boardColumnsData.map(boardColumnData => boardColumnRepository.save(boardColumnData)));
}

// Создаем несколько тестовых пользователей
export async function createTestUsers(
  userRepository: Repository<User>,
  roleForUser: Role,
  count = 10
): Promise<User[]> {
  return await Promise.all(
    Array.from({ length: count }, async (_, i) =>
      createUser(
        userRepository,
        'name',
        'last name',
        `user${i}`,
        `user${i}@example.com`,
        'hashed_password',
        roleForUser
      )
    )
  );
}

// Делаем пользователей участниками доски
export async function createTestBoardMembers(
  boardMemberRepository: Repository<BoardMember>,
  board: Board,
  users: User[]
): Promise<void> {
  const boardMembersData = users.map(user => ({
    board: board,
    user: user,
    fullName: user.username,
    username: user.username,
    roleName: user.role.description,
    joinedAt: new Date()
  }));
  await Promise.all(boardMembersData.map(boardMember => boardMemberRepository.save(boardMember)));
}

// Делаем пользователей участниками доски
export async function createTestBoardCards(
  boardCardRepository: Repository<BoardCard>,
  boardColumn: BoardColumn,
  users: User[],
  count = 5
): Promise<BoardCard[]> {
  return await Promise.all(
    Array.from({ length: count }, async (_, i) => {
      const createdBoardCardDto = {
        boardColumn: boardColumn,
        title: `Test Card ${i + 1}`,
        description: `Description for Test Card ${i + 1}`,
        order: i + 1,
        priority: CardPriorityType.MEDIUM,
        dueDate: null
      };

      return createBoardCard(boardCardRepository, createdBoardCardDto, users[i % users.length]);
    })
  );
}

// Делаем пользователей участниками карточки
export async function createTestBoardCardMembers(
  boardCardMemberRepository: Repository<BoardCardMember>,
  boardCard: BoardCard,
  users: User[]
): Promise<BoardCardMember[]> {
  const boardCardMembers = users.map(user => ({
    board_card: boardCard,
    user: user,
    joined_at: new Date()
  }));

  return await Promise.all(boardCardMembers.map(boardCardMember => boardCardMemberRepository.save(boardCardMember)));
}

// Создаем комментарии
export async function createTestBoardCardComments(
  boardCardCommentRepository: Repository<BoardCardComment>,
  boardCard: BoardCard,
  users: User[]
): Promise<BoardCardComment[]> {
  const boardCardComments = users.map(user => ({
    board_card: boardCard,
    user: user,
    text: `comment from user ${user.id}`
  }));

  return await Promise.all(
    boardCardComments.map(BoardCardComment => boardCardCommentRepository.save(BoardCardComment))
  );
}
