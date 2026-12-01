# Additional Feature Ideas

ForePets already supports accounts, pet management, and health records. The following features build on that foundation and could add practical value without significantly expanding the project's scope.

| Feature | Relative effort | User value |
|---|---:|---|
| Search and filter pets | Very low | Quickly find a pet by name, species, or breed as the list grows. |
| Filter health records | Low | Find a record by type or date in a pet's health journal. |
| Printable pet health summary | Low | Bring a pet's details and health history to a veterinary visit. |
| Upcoming care reminders | Medium | Help owners remember vaccine boosters and checkups. |
| Weight history and trend | Medium | Make it easier to follow a pet's weight over time. |

## Suggested Features

### 1. Search and filter pets

Add a search field to the pet list with optional species or breed filters. The current pet list is already loaded in the frontend, so filtering can initially be done there without changing the API or database.

### 2. Filter health records

Add filters to a pet's health journal for record type (checkup, vaccine, weight, or note) and date. This can operate on the records already loaded for that pet.

### 3. Printable pet health summary

Provide a print-friendly view containing the pet's profile and health records, with a print action using the browser's built-in print dialog. This could be useful when visiting a veterinarian and does not require a new backend service.

### 4. Upcoming care reminders

Let owners record a due date for a future vaccine booster or checkup, then show upcoming and overdue items in the pet profile or a dashboard. Health records currently describe events that have already happened, so this feature would need a due-date field and corresponding form, API, and database updates.

### 5. Weight history and trend

Show recorded weight measurements over time, initially as a simple dated list and optionally as a chart. The current pet profile stores only the latest weight, and health records have no structured measurement field. A reliable history therefore needs a numeric weight value on weight records before charting.

## Recommended Order

Start with pet search and health-record filters: they are the smallest changes, use existing data, and require no backend or schema changes. A printable summary is another relatively small, practical improvement. Consider care reminders and weight history after deciding how to represent their additional date and measurement data.
