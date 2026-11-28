export type TotalTimeTracking = {
  boardId: number,
  boardCardId: number,
  date: string,
  totalTime: TimeInterval,
  fullName: string;
}

export type TimeTracking = TotalTimeTracking & {
  id: number,
  userId: number,
  createdAt: string
}

export type TimeInterval = {
  hours: number,
  minutes: number,
  seconds?: number;
}

export interface EnrichedTimeTracking extends TimeTracking {
  fullName: string;
}
