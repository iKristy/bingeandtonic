# Architecture
- Fetch upcoming schedules through the existing TMDb service and share season episode queries with details; this avoids schema changes and duplicate season requests.
- Derive date grouping and finale dates in pure utilities with focused tests; unknown air dates must never become inferred finale dates.