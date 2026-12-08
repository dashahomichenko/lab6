# Сервіс скорочення посилань (Лабораторна робота № 6)

Веб-сервіс скорочення URL, спроєктований за підходом **design-first** (`openapi.yaml`) та реалізований на **Express.js 5**, **PostgreSQL** (`pg-promise`) і **Docker Compose**.

## Вимоги
- Docker та Docker Compose

## Запуск проєкту з нуля

1. Клонуйте репозиторій та перейдіть у директорію проєкту:
   ```bash
   git clone [https://github.com/dashahomichenko/web-lab6.git](https://github.com/dashahomichenko/web-lab6.git)
   cd web-lab6
   ```

2. Створіть файл змінних середовища `.env` на основі `.env.sample` та за потреби змініть пароль БД:
   ```bash
   cp .env.sample .env
   ```

3. Запустіть сервіс і базу даних однією командою:
   ```bash
   docker compose up --build
   ```

## Основні адреси
- **Swagger UI (інтерактивна документація):** `http://localhost:3000/docs`
- **Health check:** `http://localhost:3000/api/health`
- **API посилань:** `http://localhost:3000/api/links`
- **Перехід за коротким посиланням:** `http://localhost:3000/{code}`

## Зупинка
- Зупинити контейнери зі збереженням даних у БД:
  ```bash
  docker compose down
  ```
- Зупинити контейнери та видалити дані бази:
  ```bash
  docker compose down --volumes
  ```