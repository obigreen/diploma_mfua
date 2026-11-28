export type CreateCard = {
  boardId: number;
  boardColumnId: number,
  userId?: number,
  title: string
  description?: string | null
  order?: number,
  priority?: "low" | "medium" | "high" | "none",
  dueDate?: string
}
