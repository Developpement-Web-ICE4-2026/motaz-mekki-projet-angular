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
The Angular routes that create or edit pets and health records use the functional `authGuard`.
When demo access is missing, navigation is redirected to `/login` with the original URL as `returnUrl`.
The `/login` page grants demo access for the session. This is a frontend demo, not a production authentication system.

## Sources
- Angular, Express, Docker Compose and Swagger documentation used in the project setup
- Development assistance: GitHub Copilot
