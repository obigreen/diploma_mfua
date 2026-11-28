export type BoardAction = {
  id: number;
  userId: number;
  targetUserId?: number;
  boardId: number;
  boardCardId: number;
  actionType: string;
  details: string;
  createdAt: string;
}

export type BoardActionWithUserInfo = BoardAction & {
  fullName: string,
  targetFullName: string
}
