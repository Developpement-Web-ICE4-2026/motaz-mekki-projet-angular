---
description: Build the ForePets backlog and create the GitHub Issues
agent: agent
---

You are helping an individual student plan the ForePets Angular course project.
Use the GitHub MCP tools on THIS repository. Do not write application code.

Context to read first:
- README.md and .github/copilot-instructions.md (stack, entities, course rules)
- the repo structure (frontend/, backend/, docs/, rapport/, presentation/)

Final defense / delivery date: ${input:deadline:Defense date (YYYY-MM-DD)}
Assignee GitHub username: ${input:assignee:Your GitHub username}

Step 1 — PROPOSE, do not create yet.
Show a table of 20-25 tasks covering: cahier des charges, maquettes, conception,
backend (Express + SQLite, Pets CRUD, HealthRecords CRUD, Swagger docs on every endpoint),
Docker (backend, frontend multi-stage Node -> Nginx, docker-compose, .dockerignore, .env.example),
frontend (components with @Input/@Output, @if/@for, custom pipe, services + DI, routing with params,
reactive forms + custom validator, HttpClient CRUD, Signals state), unit tests (one service, one component),
bonus (guard, interceptor), README with Swagger screenshot, rapport PDF, presentation, soutenance.
Columns: #, title, label, suggested due date (spread evenly from today to the defense date,
backend and Docker early), dependencies.

Step 2 — WAIT for my confirmation or edits. Do not create anything before I answer.

Step 3 — After I confirm, create one GitHub Issue per task with:
- a clear title
- body: short description, a checklist of sub-tasks, acceptance criteria,
  and a line "Date limite: YYYY-MM-DD"
- one label among: admin, backend, frontend, docker, test, docs, bonus
- the assignee above
Create issues one by one, then list the created issue numbers and links.
Never create duplicates: check existing issues first.
