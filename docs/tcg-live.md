# Phase 10 — Pokémon TCG physique et Live
## Sources
- https://tcgdex.dev/tcg-live — multilingual card metadata, series, sets, artwork and stable IDs.
- https://support.pokemon.com/hc/en-us/articles/6489934466708 — official migration rules and variant distinctions.
- https://support.pokemon.com/hc/en-us/articles/4403724591124 — exclusions.
## Scope
All physical Pokémon TCG sets from Base Set (1999 internationally), including earlier Japanese releases where catalogued, promotional sets, McDonald's, special sets, secret cards and regional printings. No release-date cutoff. Exclude Pocket from this module only. Independent physical and Live quantities; Live eligibility is separate, verified when evidence exists, otherwise unknown. Do not equate paper legality with Live availability. Catalogue completeness must be audited by market and language; localized card pools are not necessarily equivalent.
## Architecture
Independent physical and Live inventory namespaces and separate Supabase table. Stable set/card IDs, variant-specific quantities; language is a display preference, not part of ownership identity. Load series then sets then cards on demand. Use English canonical IDs for completeness; localized names and art must match ID, with identified fallback. Validate imports and preserve existing collections. No account credentials or undocumented private game endpoints. Manual tracking first; deck-list imports are not full inventory imports.
## Verification
Fixture tests for filtering, localization, variant identity and data persistence; browser checks for navigation; source coverage and real sync verification before claiming completeness.
