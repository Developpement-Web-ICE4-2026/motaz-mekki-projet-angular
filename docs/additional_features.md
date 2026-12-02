# Additional Feature Ideas

ForePets already supports accounts, pet management, and health records. The following features build on that foundation and could add practical value without significantly expanding the project's scope.

| Feature | Relative effort | User value |
|---|---:|---|
| Search and filter pets | Very low | Quickly find a pet by name, species, or breed as the list grows. |
| Filter health records | Low | Find a record by type or date in a pet's health journal. |
| Printable pet health summary (Implemented) | Low | Bring a pet's details and health history to a veterinary visit. |
| Upcoming care reminders (Implemented) | Medium | Help owners remember vaccine boosters and checkups. |
| Weight history and trend (Implemented) | Medium | Make it easier to follow a pet's weight over time. |

## Suggested Features

### 1. Search and filter pets

Add a search field to the pet list with optional species or breed filters. The current pet list is already loaded in the frontend, so filtering can initially be done there without changing the API or database.

### 2. Filter health records (Implemented)

The health journal filters the records already loaded for the current pet by record type and an inclusive date range.

### 3. Printable pet health summary (Implemented)

The pet profile links to a print-friendly summary containing the pet's details and complete health journal. Its print action uses the browser's built-in print dialog, so no backend service is required.

### 4. Upcoming care reminders (Implemented)

Owners can add vaccine booster or checkup reminders with a due date and optional notes from the pet profile. The profile lists upcoming, due-today, and overdue reminders; reminders can be removed after they are no longer needed. Reminders use a separate API resource and database table because health records describe events that have already happened.

### 5. Weight history and trend (Implemented)

Weight health records store a positive numeric measurement in kilograms. The pet profile shows those measurements by date and the change since the preceding recorded measurement; older records without a structured value remain available in the health journal but are omitted from this history.

## Recommended Order

Start with pet search and health-record filters: they are the smallest changes, use existing data, and require no backend or schema changes. A printable summary is another relatively small, practical improvement. Consider care reminders and weight history after deciding how to represent their additional date and measurement data.
