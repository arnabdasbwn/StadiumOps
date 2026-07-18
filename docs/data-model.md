# Data Model

The MVP models zones, gates, amenities, routes, incidents, alerts, demo users, and structured AI instructions.

Validation rejects missing required arrays, duplicate zone/gate IDs, negative crowd counts, invalid capacities, unknown route endpoints, and accessibility routes that are not step-free.

Synthetic data lives in `src/data/synthetic-stadium.json` and is designed to support the core demo scenarios without external setup.
