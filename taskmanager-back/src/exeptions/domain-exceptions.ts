import { HttpException, HttpStatus } from '@nestjs/common';

export class DomainException extends HttpException {
  constructor(
    public readonly errorsMessages: { message: string; field?: string }[],
    status: HttpStatus,
  ) {
    super({ errorsMessages }, status);
  }
}

export class UnauthorizedDomainException extends DomainException {
  constructor(message: string, field?: string) {
    super([{ message, field }], HttpStatus.UNAUTHORIZED);
  }

  static create(message: string, field?: string) {
    return new UnauthorizedDomainException(message, field);
  }
}

export class BadRequestDomainException extends DomainException {
  constructor(message: string, field?: string) {
    super([{ message, field }], HttpStatus.BAD_REQUEST);
  }

  static create(message: string, field?: string) {
    return new BadRequestDomainException(message, field);
  }
}

export class NotFoundDomainException extends DomainException {
  constructor(message: string, field?: string) {
    super([{ message, field }], HttpStatus.NOT_FOUND);
  }

  static create(message: string, field?: string) {
    return new NotFoundDomainException(message, field);
  }
}

export class ForbiddenDomainException extends DomainException {
  constructor(message: string, field?: string) {
    super([{ message, field }], HttpStatus.FORBIDDEN);
  }

  static create(message: string, field?: string) {
    return new ForbiddenDomainException(message, field);
  }
}

export class ConflictDomainException extends DomainException {
  constructor(message: string, field?: string) {
    super([{ message, field }], HttpStatus.CONFLICT);
  }

  static create(message: string, field?: string) {
    return new ConflictDomainException(message, field);
  }
}

export class TooManyRequestsDomainException extends DomainException {
  constructor(message: string, field?: string) {
    super([{ message, field }], HttpStatus.TOO_MANY_REQUESTS);
  }

  static create(message: string, field?: string) {
    return new TooManyRequestsDomainException(message, field);
  }
}
