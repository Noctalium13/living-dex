# Phase 10 — Pokémon TCG Live
## Sources
- https://tcgdex.dev/tcg-live — multilingual card metadata, series, sets, artwork and stable IDs.
- https://support.pokemon.com/hc/en-us/articles/6489934466708 — official migration rules and variant distinctions.
- https://support.pokemon.com/hc/en-us/articles/4403724591124 — exclusions.
## Scope
Use TCGdex physical-card data as candidate catalog, not proof of availability in Live. Include Black & White and later as candidates; exclude Pocket, pre-BW and McDonald's cards. Keep ownership eligibility separate from format legality. Unknown eligibility must be explicitly marked. Do not equate paper Expanded with Live Expanded Beta.
## Architecture
Independent storage namespace livingDex.live.v1 and separate Supabase table. Stable set/card IDs, variant-specific quantities; language is a display preference, not part of ownership identity. Load series then sets then cards on demand. Use English canonical IDs for completeness; localized names and art must match ID, with identified fallback. Validate imports and preserve existing collections. No account credentials or undocumented private game endpoints. Manual tracking first; deck-list imports are not full inventory imports.
## Verification
Fixture tests for filtering, localization, variant identity and data persistence; browser checks for navigation; source coverage and real sync verification before claiming completeness.
