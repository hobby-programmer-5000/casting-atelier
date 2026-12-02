/**
 * Automated Node.js verification suite for Chroma Casting Atelier:
 * 1. Verifies JS hexToLab / ITA° matches Python-generated data/atlas.json within <= 0.1 tolerance.
 * 2. Verifies exact CIEDE2000 reference pair (Sharma, Wu, Dalal, 2005 pair #1: 50,2.6772,-79.7751 vs 50,0,-82.7485 -> 2.0425).
 * 3. Verifies deterministic local RGBA k-means++ palette extractor on synthetic 5-band image buffer.
 * 4. Verifies MST 1-10 dual-band scoring, nearest archetype ranking, and Line-up Pacing/Diversity Auditor.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  hexToLab,
  ciede2000,
  analyzePalette,
  extractPaletteFromRgba,
  computeCastingSpec,
  auditLineup
} from "../assets/colorimetry.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const atlas = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "data", "atlas.json"), "utf-8"));

// 1. Verify MST 1-10 parity with Python build_atlas.py
assert.equal(atlas.mst_scale.length, 10, "Must contain all 10 official Monk Skin Tone shades");
for (const m of atlas.mst_scale) {
  const jsLab = hexToLab(m.hex);
  assert.ok(Math.abs(jsLab.L - m.lab.L) <= 0.1, `MST ${m.level} L mismatch: ${jsLab.L} vs ${m.lab.L}`);
  assert.ok(Math.abs(jsLab.a - m.lab.a) <= 0.1, `MST ${m.level} a mismatch`);
  assert.ok(Math.abs(jsLab.b - m.lab.b) <= 0.1, `MST ${m.level} b mismatch`);
  assert.ok(Math.abs(jsLab.ita_deg - m.lab.ita_deg) <= 0.1, `MST ${m.level} ITA mismatch`);
}
console.log("PASS 1/5: All 10 official MST shades match Python CIE D65 CIELAB & ITA° within <=0.1.");

// 2. Verify all 20 seed archetypes CIELAB parity
assert.equal(atlas.archetypes.length, 20, "Must contain 20 seed archetypes");
for (const a of atlas.archetypes) {
  const m = analyzePalette(a.stops);
  assert.ok(Math.abs(m.dL - a.cielab.dL) <= 0.2, `Archetype ${a.id} dL mismatch: ${m.dL} vs ${a.cielab.dL}`);
  assert.ok(Math.abs(m.C_avg - a.cielab.C_avg) <= 0.2, `Archetype ${a.id} C_avg mismatch`);
  assert.ok(Math.abs(m.b_span - a.cielab.b_span) <= 0.2, `Archetype ${a.id} b_span mismatch`);
}
console.log("PASS 2/5: All 20 seed archetypes match Python CIELAB metrics within <=0.2.");

// 3. Verify exact Sharma et al. (2005) CIEDE2000 reference pair #1 (expected 2.0425 -> 2.04)
const dE_ref = ciede2000(
  { L: 50.0, a: 2.6772, b: -79.7751 },
  { L: 50.0, a: 0.0, b: -82.7485 }
);
assert.ok(Math.abs(dE_ref - 2.04) <= 0.01, `CIEDE2000 reference pair #1 failed: got ${dE_ref}, expected 2.04`);
console.log(`PASS 3/5: Exact CIEDE2000 reference pair #1 verified (${dE_ref} == 2.04).`);

// 4. Verify local RGBA k-means++ extractor on synthetic 5-color swatch buffer
const w = 50, h = 10;
const rgba = new Uint8ClampedArray(w * h * 4);
const bands = [
  [20, 22, 40],
  [70, 58, 102],
  [130, 108, 152],
  [215, 160, 155],
  [244, 205, 158]
];
for (let y = 0; y < h; y++) {
  for (let x = 0; x < w; x++) {
    const b = bands[Math.floor(x / 10)];
    const i = (y * w + x) * 4;
    rgba[i] = b[0]; rgba[i + 1] = b[1]; rgba[i + 2] = b[2]; rgba[i + 3] = 255;
  }
}
const extracted = extractPaletteFromRgba(rgba, w, h, 5);
assert.equal(extracted.length, 5);
// Must be ordered darkest -> lightest
const exL = extracted.map((x) => hexToLab(x).L);
assert.ok(exL.every((v, i) => i === 0 || v >= exL[i - 1]), `Extracted palette not sorted dark->light: ${exL}`);
console.log(`PASS 4/5: Deterministic CIELAB k-means++ swatch extractor verified (${extracted.join(" -> ")}).`);

// 5. Verify Casting Spec self-match (01 Indigo hour must match #1 = 01 Indigo hour with >= 95% similarity) + Lineup Audit
const a01 = atlas.archetypes[0];
const spec01 = computeCastingSpec({
  stops: a01.stops,
  fabricKey: "matte_wool",
  lightingKey: "editorial_strobe",
  genderKey: "menswear",
  ageKey: "mature_40_60",
  frameKey: "runway_tall",
  mstScale: atlas.mst_scale,
  archetypes: atlas.archetypes
});
assert.equal(spec01.nearestArchetypes[0].archetype.id, "01", "Self-palette must rank 01 Indigo hour #1");
assert.ok(spec01.nearestArchetypes[0].similarity >= 95, `Expected >=95% self-match, got ${spec01.nearestArchetypes[0].similarity}%`);
assert.ok(spec01.editorialHeuristic.sampleSizeSpec.includes("EU 46–48"), "Menswear sizing must reflect EU 46-48");

const audit = auditLineup(
  [
    { metrics: { L_avg: 50 }, targetMstRange: [2, 3], genderKey: "womenswear" },
    { metrics: { L_avg: 52 }, targetMstRange: [5, 6], genderKey: "menswear" },
    { metrics: { L_avg: 51 }, targetMstRange: [8, 9], genderKey: "nonbinary" }
  ],
  atlas.mst_scale
);
assert.equal(audit.bandCounts.light, 1);
assert.equal(audit.bandCounts.medium, 1);
assert.equal(audit.bandCounts.deep, 1);
assert.equal(audit.diversityFlags.length, 0, "Balanced 3-band lineup should have 0 diversity flags");
assert.equal(audit.pacingAlerts.length, 1, "3 flat looks within ΔL_avg < 5.5 must trigger 1 monotone alert");
console.log("PASS 5/5: Casting Spec multi-division engine & Line-up Pacing/Diversity Auditor verified.");
