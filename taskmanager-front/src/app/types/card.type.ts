export type Card = {
  id: number;
  boardColumnId: number;
  creatorId: number;
  title: string;
  description?: string | null;
  order: number;
  priority: "low" | "medium" | "high" | "none";
  dueDate?: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string;
}
