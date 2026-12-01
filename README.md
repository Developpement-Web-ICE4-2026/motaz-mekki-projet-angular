# ForePets

Web app to track your pets' well-being. Angular + Express + SQLite, containerized with Docker.

## Prerequisites
- Docker and Docker Compose

## Run
```bash
cp .env.example .env
docker compose up --build
```

## URLs
- Application: http://localhost:4200
- Swagger UI: http://localhost:5000/swagger

## Swagger UI
_Add a screenshot here (docs/swagger.png)._

## Project specification
- [Cahier des charges](docs/cahier-des-charges.md)
- [Maquettes des écrans Pet et HealthRecord](docs/wireframes.md)
- [Conception SQLite et API REST](docs/api-conception.md)

## Bonus: protected routes

Angular routes that create or edit pets and health records use the functional `authGuard`.
When demo access is missing, navigation is redirected to `/login` with the original URL as `returnUrl`.
The `/login` page grants demo access for the session. This is not a production authentication system.

## Architecture
_Short description: Angular frontend, Express API, SQLite volume._

## Sources and AI assistance
_Cite external sources and mention GitHub Copilot usage._
