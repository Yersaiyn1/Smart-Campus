# Project
Smart Campus room availability checker; one room, fictional data.

# Constraints
Preserve AC1-AC5; no backend, login or booking creation.

# Engineering rules
Prefer pure functions and minimal changes; use at most 2 justified patterns.
Do not mutate booking fixtures; keep responsive UI feedback.
Extract the duplicated validation logic from App.tsx (lines 31-36) and lib.ts into a single shared pure function.

# Verification
Run existing tests and add focused regression tests.
Report changed files, rationale and test evidence.

# Data privacy
Never insert real personal data (PII) into data.ts or any fixture file.
All names, bookings, and identifiers must remain fictional demo data.