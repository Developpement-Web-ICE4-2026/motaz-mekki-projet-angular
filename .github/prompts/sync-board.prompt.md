---
description: Sync repo Issues into the GitHub Project board (status + deadline)
agent: agent
---

Use the GitHub MCP tools (github + github-projects) on THIS repository.
Do not write application code.

Project number: ${input:project:Project number (from the project URL, e.g. 1)}
Project owner: ${input:owner:Your GitHub username or the organization that owns the project}

Step 1 — READ ONLY
- Get the project's fields and the ids of the Status options
  (📌 Backlog, 📝 À faire, 🔄 En cours, 👀 En revue, ✅ Terminé) and the "Date limite" field.
- List all open Issues in this repo and all items already in the project.

Step 2 — PROPOSE, do not change anything yet.
Show a table: Issue #, title, already in project?, proposed Status, proposed Date limite.
Rules:
- Issues missing from the project: add them.
- Date limite = the "Date limite: YYYY-MM-DD" line in the Issue body.
- Status: due within 14 days -> 📝 À faire, otherwise 📌 Backlog.
- Never touch items already in 🔄 En cours, 👀 En revue or ✅ Terminé.

Step 3 — WAIT for my confirmation. Then apply the changes and list what was done.
