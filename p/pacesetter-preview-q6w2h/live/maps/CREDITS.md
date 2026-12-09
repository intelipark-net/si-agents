# Offline map data

- Map data: © OpenStreetMap contributors, available under the Open Database License (ODbL) 1.0 - https://www.openstreetmap.org/copyright
- Vector tiles: Protomaps basemap build (schema 4.15.2, OSM replication time 2026-10-25T04:00Z), https://protomaps.com - derived from OpenStreetMap (ODbL) and Natural Earth (public domain). Free, no API key.
- How `tulum.pmtiles` was made (free tools only, nothing bulk-downloaded from tile.openstreetmap.org):
  `pmtiles extract https://build.protomaps.com/20261025.pmtiles tulum.pmtiles --bbox=-87.58,20.08,-87.28,20.45 --maxzoom=15`
  then `node scripts/build-maps.mjs` writes `tulum.index.json` (exact per-tile sizes so the app can show the download size before downloading).
- The map is drawn by the app itself (src/basemap.ts) from the vector tiles; no fonts, sprites or style files are fetched.
- The app shows "© OpenStreetMap contributors" on the map.
