import { INestApplication } from '@nestjs/common';
import { globalPrefixSetup } from './global-prefix.setup';
import {swaggerSetup} from "./swagger.setup";
import {pipesSetup} from "./pipes.setup";

export function appSetup(app: INestApplication) {
  app.enableCors({
    origin: 'http://localhost:4200', // Укажи конкретный источник (Angular)
    credentials: true, // Разрешить отправку cookies
  });
  pipesSetup(app);
  globalPrefixSetup(app);
  swaggerSetup(app);
  // validationConstraintSetup(app);
}
