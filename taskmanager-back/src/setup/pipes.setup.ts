import { INestApplication, ValidationPipe } from '@nestjs/common';
import { ValidationErrorResponse } from '../exeptions/validation-error-response';

export function pipesSetup(app: INestApplication) {
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      stopAtFirstError: true,
      exceptionFactory: errors => {
        const formattedErrors = errors.flatMap(error => {
          if (error.constraints) {
            return Object.keys(error.constraints).map(key => ({
              message: error.constraints![key],
              field: error.property
            }));
          }
          return [];
        });

        throw new ValidationErrorResponse(formattedErrors);
      }
    })
  );
}
