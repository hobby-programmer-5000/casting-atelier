# Chroma Casting Atelier (`casting-atelier`)

**100% Local Fashion Pre-Production Colorimetry, Line-up Telemetry & Agency Casting Brief Studio**

Chroma Casting Atelier helps fashion creative directors, casting directors, and stylists turn unreleased seasonal fabric swatches and collection palettes into structured, agency-ready casting briefs — strictly inside the local browser with zero server uploads.

## Why This Exists

In fashion pre-production, vague verbal prompts ("moody", "sharp", "effortless") often drift between the designer, casting director, photographer, HMU lead, and mother agencies (Entwistle, 2002; Entwistle & Wissinger, 2006). Chroma Casting Atelier replaces guesswork with a transparent, three-tier reference system:

- **`MEASURED · CIE D65`:** Deterministic CIELAB ($\Delta L^*$, $L_{\min}$–$L_{\max}$, $C_{\text{avg}}$, $C_{\max}$, $b_{\text{avg}}$, $b_{\text{span}}$), exact CIEDE2000 color difference, and local Canvas k-means++ perceptual swatch extraction.
- **`PEER-REVIEWED · 15 DOIs`:** Official 10-shade Monk Skin Tone (MST 1–10) harmony and high-contrast bands (Heldreth et al., 2024; Del Bino & Bernerd, 2013), facial luminance contrast targets (Russell, 2009; Perrett & Sprengelmeyer, 2021), color emotion metrics (Ou et al., 2004; Palmer & Schloss, 2010; Elliot & Maier, 2014; Jonauskaite et al., 2020), and visual texture mappings (Tamura et al., 1978; Spence, 2011).
- **`HEURISTIC · STUDIO CRAFT`:** Practical lighting Kelvin/contrast ratios, modifier guidance, MST 7–10 deep-skin flashback safeguards, dual-unit sample frames (`cm / ft'in"`, `EU / US / KR`), movement cues, and chromatic conflict warnings — explicitly labeled as studio heuristics rather than scientific laws.

## Four Integrated Workspaces

1. **01 Swatch & Spec Studio:** Drag and drop an unreleased fabric swatch or moodboard photo (zero bytes leave the browser), edit 2–5 HEX stops, pick materiality/lighting/division/age/frame targets, and generate an instant evidence-graded casting spec plus Top-3 nearest visual matches from the 30-model Casting Atlas.
2. **02 Line-up Board:** Sequence multi-look runway or campaign capsules, inspect live SVG lightness ($L^*$) pacing curves for monotone runs or abrupt tonal cliffs, and audit Monk Skin Tone 1–10 distribution across Light (`1–3`), Medium (`4–6`), and Deep (`7–10`) bands.
3. **03 Agency Casting Brief:** Complete project headers (dates, usage, territory, exclusivity) and export via clean A4/Letter Print-to-PDF deck (`@media print`), plain-text agency email copy, downloadable Markdown (`.md`), or local project JSON save/re-import. Automatically includes text-only Option Holds summaries from the Casting Wall.
4. **04 Casting Wall (Phase 3 — Session-RAM Polaroid Simulator):** Drop agency-submitted digitals or polaroids strictly into local browser RAM (0 bytes uploaded, never saved to `localStorage` or JSON exports, zero AI modification), compare them side-by-side against any look's 5-stop fabric strip or split backdrop, click the photo to sample lit skin CIELAB & nearest Monk Skin Tone (`1–10`) with live $|\Delta L^*|$ and $\Delta E_{00}$ fit diagnostics, and tag `Confirmed`, `1st/2nd/3rd Option`, `Shortlist`, or `Pass` holds. Includes a one-click fictional 5-plate demo loader.

## Privacy, Legal & Ethical Guardrails

- **NDA-Safe Local Execution:** Plain ES modules and HTML5 Canvas run 100% client-side with zero backend or analytics. Unreleased SS/FW garment photos stay strictly on your device.
- **No Real Likenesses / NY Fashion Workers Act Compliance:** All 20 seed visual plates are fictional synthetic archetypes ported from our companion archive (`textured-gradient-models`). This tool never scrapes, swaps, or generates digital replicas of real models, respecting the New York Fashion Workers Act (NY Labor Law Article 36, effective June 19, 2025).

## Full 30-Model Multi-Division Casting Atlas (Phase 2 — MST 1–10 Complete)

Both the spec calculator and the bundled visual reference atlas (`data/atlas.json`, `schema_version: 2.1.0`, **60 studio cuts = 30 portraits + 30 head-to-toe full-body shots**) span **all 10 official Monk Skin Tone levels (MST 1–10)** and all major fashion casting divisions:

- **Seed Editorial Pack (`01–20`):** 20 original womenswear editorial archetypes ported from `textured-gradient-models` (`MST 1–9`).
- **Phase 2 Multi-Division Expansion Pack (`21–30`):** 10 new original archetypes crafted directly for Chroma Casting Atelier covering **Menswear** (`21 Obsidian Tailoring · MST 10`, `24 Basalt Monolith · Mature 50s · MST 7`, `26 Ochre Travertine · MST 5–6`, `28 Celadon Mist · MST 3–4`), **Non-Binary / Fluid** (`25 Chrome Organza · MST 1–2`, `27 Cobalt Lacquer · MST 9–10`, `29 Oxblood Velvet · Curve L–XL · MST 4–5`), **Mature 50s–60s Womenswear** (`23 Silvered Wool · MST 2–3`, `30 Saffron Linen · MST 8`), and **Curve / Plus Couture** (`22 Terracotta Loom · EU 42–46 · MST 7`).

In Workspace 01, switching **Match Division / All 30** aligns Top-3 visual matching directly to your active division (`Womenswear`, `Menswear`, `Non-Binary`) and age bracket (`Mature 40–60+`), while the **Casting Atlas (30)** browser filters simultaneously by division/persona and MST 1–10 tonal band.

## Running Locally

```bash
python -m http.server 8770 --bind 127.0.0.1
```

Then open `http://127.0.0.1:8770/`.

To verify exact parity between Python and JavaScript CIELAB D65, CIEDE2000, MST 1–10 scoring, and line-up auditing:

```bash
node scripts/verify_colorimetry.mjs
```

## Inspiration & Credits

- Built as the fashion pre-production studio extension of [textured-gradient-models](https://github.com/hobby-programmer-5000/textured-gradient-models).
- Seed palette taxonomy and 20-archetype visual archive were originally sparked by **Damir Sokolovsky ([@heydamir](https://x.com/heydamir))** and his X post *[20 textured gradients for your next project](https://x.com/heydamir/status/2127852614994075657)* (December 2, 2026). Independent open-source project; unaffiliated with and not redistributing any of Damir Sokolovsky's original graphic assets.
- Full scientific framework and 16 APA references: [METHODOLOGY.md](METHODOLOGY.md).
- Contributors & CRediT roles: [CONTRIBUTORS.md](CONTRIBUTORS.md).

## Licensing

- **Code & Web App:** [MIT License](LICENSE)
- **Methodology, Schema & Seed Visual Assets:** [CC BY 4.0 + CC0 1.0 Synthetic Imagery Disclosure](LICENSE-CONTENT.md)
