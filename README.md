# ForePets

ForePets is a web application for tracking pets and their well-being.
The frontend is Angular, the REST API is Express/TypeScript, and data is stored in SQLite.
Docker Compose is the recommended way to start the complete application.

## Prerequisites
- Docker with Docker Compose, for the containerized setup
- Node.js 24 and npm 11, for local development

## Start with Docker Compose
```bash
cp .env.example .env
docker compose up --build
```

Stop the containers with:
```bash
docker compose down
```

The SQLite database is persisted in the `api-data` Docker volume.

## Start locally
Terminal 1 - API:
```bash
cd backend
npm install
export JWT_SECRET="$(openssl rand -hex 32)"
npm run dev
```

Terminal 2 - Angular application:
```bash
cd frontend
npm install
npm start
```

## URLs
- Angular application: http://localhost:4200
- REST API: http://localhost:5000/api
- Swagger UI: http://localhost:5000/swagger
- Swagger JSON/OpenAPI UI: http://localhost:5000/api-docs
- API health check: http://localhost:5000/api/health

## Swagger UI
![ForePets Swagger UI](docs/swagger.png)

## Project specification
- [Cahier des charges](docs/cahier-des-charges.md)
- [Maquettes des écrans Pet et HealthRecord](docs/wireframes.md)
- [Conception SQLite et API REST](docs/api-conception.md)

## Architecture
- `frontend/`: standalone Angular application; routes, pages, reusable components, services and signals
- `backend/`: Express REST API, Swagger documentation, validation and SQLite access
- `backend/src/db.ts`: SQLite initialization and schema
- `backend/src/routes/`: HTTP routes for pets and health records
- `docker-compose.yml`: runs the frontend, API and persistent SQLite volume

The browser calls the API through the `/api` proxy. The API exposes pet and health-record resources and Swagger UI.

## Authentication
Set `JWT_SECRET` to the output of `openssl rand -hex 32` in the root `.env` file before starting Docker Compose. Users can create accounts from the `/login` page; usernames are unique and passwords are stored as salted scrypt hashes. Login and signup return a signed, eight-hour bearer token that the browser keeps for its session.

All pet and health-record endpoints require authentication, and each account can only read or modify its own pets and records. The SQLite database is stored in the `api-data` Docker volume, so it remains available after `docker compose down` (do not use `docker compose down -v` if you want to keep it). For local development, the database is stored at `backend/data/forepets.db` by default. Existing databases with unowned pets are associated with the legacy `AUTH_USERNAME` / `AUTH_PASSWORD` account during startup when both variables are provided.

The API writes structured JSON request logs to stdout, including request ID, status, and duration. Login success/failure events are logged without usernames, passwords, or authorization headers.

## Sources
- Angular, Express, Docker Compose and Swagger documentation used in the project setup
- Development assistance: GitHub Copilot
