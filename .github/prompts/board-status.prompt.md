---
description: Read-only progress report of the project board
agent: agent
---

Use the GitHub MCP tools on THIS repository. Read only: change nothing.

Project number: ${input:project:Project number}
Project owner: ${input:owner:Your GitHub username or organization}

Report, briefly:
1. Number of items per Status column.
2. Overdue items (Date limite passed, not ✅ Terminé).
3. Items due in the next 7 days.
4. Open Pull Requests and which Issue each one closes.
5. A suggested focus list for this week (max 3 items), respecting dependencies
   (backend and Docker before frontend features).
Keep it under 25 lines.
