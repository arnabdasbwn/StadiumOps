# Upload Format

The API currently validates JSON payloads matching `StadiumState`.

Required top-level arrays:

- `zones`
- `gates`
- `amenities`
- `routes`

CSV support is planned as a parser extension before replacing active state. Invalid uploads must never corrupt existing demo state.
