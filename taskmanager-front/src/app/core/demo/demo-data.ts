import {Board} from '../../types/board.type';
import {BoardMember} from '../../types/board-member.type';
import {Card} from '../../types/card.type';
import {Column} from '../../types/column.type';

const createdAt = new Date().toISOString();
const cardTimestamp = new Date(Date.now() - 60 * 60 * 1000).toISOString();

export const demoBoard: Board = {
  id: 1,
  ownerId: 1,
  title: 'Демонстрационная доска',
  description: 'Пример доски с задачами для знакомства с интерфейсом.',
  createdAt: new Date(createdAt)
};

export const demoBoardMember: BoardMember = {
  id: 1,
  boardId: demoBoard.id,
  memberId: 1,
  fullName: 'Сергей Будякин',
  username: 'demo',
  email: '',
  roleName: 'admin',
  joinedAt: createdAt
};

export const demoColumn: Column = {
  id: 1,
  boardId: demoBoard.id,
  title: 'К выполнению',
  description: '',
  order: 1,
  createdAt: new Date(createdAt),
  deletedAt: null as unknown as Date
};

export const demoCards: Card[] = [
  {
    id: 1,
    boardColumnId: demoColumn.id,
    creatorId: demoBoardMember.memberId,
    title: 'Подготовить структуру проекта',
    description: 'Определить основные разделы проекта и порядок работы над ними.',
    order: 1,
    priority: 'none',
    createdAt: cardTimestamp,
    updatedAt: cardTimestamp,
    deletedAt: null as unknown as string
  },
  {
    id: 2,
    boardColumnId: demoColumn.id,
    creatorId: demoBoardMember.memberId,
    title: 'Проверить отображение задач на доске',
    description: 'Убедиться, что задачи отображаются в нужной колонке и в правильном порядке.',
    order: 2,
    priority: 'none',
    createdAt: cardTimestamp,
    updatedAt: cardTimestamp,
    deletedAt: null as unknown as string
  }
];
