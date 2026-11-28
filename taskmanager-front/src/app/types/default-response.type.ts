export type DefaultResponse = {
  errorsMessages: ErrorMessage[];
}

export type ErrorMessage = {
  message: string;
  field?: string;
}
