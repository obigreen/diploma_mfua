export type UserType = {
  userId: number;
  username: string;
  role: string;
};

export interface CustomRequest extends Request {
  user: UserType;
}
