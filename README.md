# Дипломный проект МФЮА

Веб-приложение для управления задачами команды. Оно разрабатывалось в рамках дипломной работы для внутреннего рабочего сценария компании, в которой я работаю. Проект делали вместе с backend-разработчиком; моя зона ответственности — клиентская часть.

В приложении есть доски, колонки и карточки задач, комментарии, участники, приглашения и учёт затраченного времени.

Полный текст дипломной работы: [Диплом Будякин С.А..docx](<Диплом Будякин С.А..docx>).

**Стек:** Angular 19, NgRx, NestJS, PostgreSQL.

## Локальный запуск

Нужны Node.js, Yarn, npm и PostgreSQL. Создайте в PostgreSQL базу `task_manager`.

В первом терминале подготовьте и запустите backend:

```bash
cd taskmanager-back
cp .development.env.example .development.env
# Укажите параметры локальной PostgreSQL и SMTP в .development.env
yarn install
yarn start:dev
```

Во втором терминале запустите frontend:

```bash
cd taskmanager-front
npm ci
npm start
```

Frontend откроется на `http://localhost:4200`, backend — на `http://localhost:3001`.
