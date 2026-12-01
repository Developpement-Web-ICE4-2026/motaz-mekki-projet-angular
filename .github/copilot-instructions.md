# ForePets — project context for Copilot

Individual Angular course project: a web app to track pets' well-being.

## Stack
- Frontend: Angular 22 (standalone components), TypeScript strict, SCSS, Signals for state
- Backend: Node.js 24 + Express + TypeScript, SQLite via better-sqlite3
- API docs: OpenAPI/Swagger UI (swagger-jsdoc + swagger-ui-express) at /swagger and /api-docs
- Deployment: Docker (frontend multi-stage Node -> Nginx, backend multi-stage), docker-compose

## Domain
- Entity Pet: name, species, breed, birth_date, weight_kg
- Entity HealthRecord: pet_id, type (checkup, vaccine, weight, note), record_date, notes
- Both need full CRUD (REST, JSON, base path /api)

## Angular rules (mandatory in the course)
- Reusable components with @Input / @Output
- Control flow: @if / @for (no *ngIf / *ngFor)
- Services + dependency injection (inject()) for business logic and HTTP; no HttpClient in components
- Routing with route params; reactive forms with at least one custom validator
- At least one custom pipe
- State: services + Signals
- Unit tests for at least one service and one component
- Bonus: functional guards and HTTP interceptors (token + error handling)

## Backend rules
- Routes in src/routes/*.ts, each endpoint documented with an @openapi JSDoc block
  (description, parameters, request body, response codes)
- Validate input, return proper status codes (201, 204, 400, 404)
- Never hard-code secrets; read from environment variables

## Style
- Small, focused changes; explain non-obvious choices in a short comment
- Use English identifiers; clear commit-ready diffs
- The student must understand and defend all code: prefer simple solutions, and explain them

# Developpement
- always do one task at a time , when prompted to do so, commit with ii-Momo as the user, and push to the remote repo
