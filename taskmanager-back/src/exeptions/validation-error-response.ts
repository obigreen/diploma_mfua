import { HttpException, HttpStatus } from '@nestjs/common';

export class ValidationErrorResponse extends HttpException {
  constructor(public errorsMessages: { message: string; field: string | null }[]) {
    super({ errorsMessages }, HttpStatus.BAD_REQUEST);
  }
}
