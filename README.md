# Дипломный проект МФЮА

Веб-приложение для управления задачами команды. Оно разрабатывалось в рамках дипломной работы для внутреннего рабочего сценария компании, в которой я работаю. Проект делали вместе с backend-разработчиком; моя зона ответственности — клиентская часть.

В приложении есть доски, колонки и карточки задач, комментарии, участники, приглашения и учёт затраченного времени.

Полный текст дипломной работы: [Диплом Будякин С.А..docx](<Диплом Будякин С.А..docx>).

**Стек:** Angular 19, NgRx, NestJS, PostgreSQL.

## Локальный запуск

Нужны Node.js 22, Yarn, npm и PostgreSQL. Если базы `task_manager` ещё нет, создайте её (подставьте своего пользователя PostgreSQL при необходимости):

```bash
createdb -U postgres -h localhost task_manager
```

В первом терминале подготовьте backend:

```bash
cd taskmanager-back
cp .development.env.example .development.env
# Заполните POSTGRES_*, замените JWT-секреты и задайте BOOTSTRAP_* в .development.env
yarn install --frozen-lockfile
yarn bootstrap:local-user
yarn start:dev
```

Команда `bootstrap:local-user` создаёт роль `user`, если её ещё нет, и подтверждённую локальную учётную запись без отправки письма. Для обычного локального входа SMTP не нужен. Регистрация и восстановление по email требуют отдельной настройки почты и ссылок в backend. Не публикуйте `.development.env`; сохраните выбранные логин и пароль отдельно.

Во втором терминале запустите frontend:

```bash
cd taskmanager-front
npm ci
npm start
```

Frontend откроется на `http://localhost:4200`, backend — на `http://localhost:3001`.
