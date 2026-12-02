import {
  FABRIC_PROFILES,
  LIGHTING_MOODS,
  FRAME_SPECS,
  normalizeHex,
  extractPaletteFromRgba,
  computeCastingSpec,
  auditLineup,
  samplePatchFromRgba,
  evaluateWallMatch
} from "./colorimetry.js";
import { I18N } from "./i18n.js";

const STORAGE_KEY = "chroma_casting_atelier_v1";

const SEASONAL_PRESETS = [
  {
    id: "aw_noir",
    label: { en: "AW Noir Tailoring", ko: "AW 누아르 테일러링" },
    stops: ["#14151B", "#2D313D", "#5E626F", "#9E9B94", "#D8D3C9"],
    fabric: "matte_wool",
    lighting: "chiaroscuro_lowkey",
    frame: "runway_tall"
  },
  {
    id: "ss_coastal",
    label: { en: "SS Coastal Resort", ko: "SS 코스탈 리조트" },
    stops: ["#1A3A47", "#4F868C", "#A8C3BC", "#E3DAC8", "#F4EFE2"],
    fabric: "liquid_silk",
    lighting: "natural_daylight",
    frame: "balanced_lookbook"
  },
  {
    id: "avant_tech",
    label: { en: "Avant-Garde Gel Tech", ko: "아방가르드 테크" },
    stops: ["#09132B", "#1F3F73", "#7F99B3", "#E8AE7B", "#E66324"],
    fabric: "technical_nylon",
    lighting: "split_gel",
    frame: "runway_tall"
  },
  {
    id: "heritage_cashmere",
    label: { en: "Heritage Cashmere", ko: "헤리티지 캐시미어" },
    stops: ["#241610", "#613320", "#9E5839", "#C99674", "#ECC798"],
    fabric: "heavy_boucle",
    lighting: "editorial_strobe",
    frame: "curve_sculptural"
  }
];

const state = {
  lang: "en",
  theme: "light",
  workspace: "studio",
  atlas: null,
  matchView: "fullbody",
  matchScope: "division",
  atlasFilter: "all",
  atlasMstFilter: "all",
  uploadedThumb: null,
  studio: {
    stops: ["#23264F", "#4B3D6B", "#826B97", "#DBA29E", "#F4CD9E"],
    fabricKey: "matte_wool",
    lightingKey: "editorial_strobe",
    genderKey: "womenswear",
    ageKey: "core_25_35",
    frameKey: "runway_tall",
    mstStrategy: "dual",
    lookName: "Look 01 — Indigo Hour Double-Faced Twill",
    lookNotes: "Diagonal wool-silk drape, clean collarbone framing, zero visible branding"
  },
  briefMeta: {
    brand: "ATELIER NOIR SEOUL",
    season: "SS27 Editorial & Showroom",
    format: "Campaign & Lookbook",
    dates: "Casting Oct 12 · Fitting Oct 18 · Shoot Oct 20–21",
    usage: "Global Digital + Print Lookbook, 12 months, non-exclusive",
    contact: "Casting Desk · casting@house-example.com",
    summary:
      "Translating architectural mineral tones, tactile natural textiles, and controlled chiaroscuro into an inclusive multi-division cast spanning Monk Skin Tone 1–10. Seeking poised camera presence over exaggerated commercial posing."
  },
  lineup: [],
  // Session RAM ONLY for real model digitals/polaroids (never written to localStorage or exported JSON)
  wall: {
    activeLookIdx: 0,
    frameMode: "strip",
    statusFilter: "all",
    talents: []
  }
};

const WALL_STATUS_META = {
  confirmed: { cls: "st-confirmed", en: "Confirmed", ko: "확정 (Confirmed)" },
  opt1: { cls: "st-opt1", en: "1st Option", ko: "1순위 옵션" },
  opt2: { cls: "st-opt2", en: "2nd Option", ko: "2순위 옵션" },
  opt3: { cls: "st-opt3", en: "3rd Option", ko: "3순위 옵션" },
  shortlist: { cls: "st-shortlist", en: "Shortlist", ko: "숏리스트" },
  pass: { cls: "st-pass", en: "Pass", ko: "보류 (Pass)" }
};

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

function t(key) {
  return (I18N[state.lang] && I18N[state.lang][key]) || I18N.en[key] || key;
}

function esc(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

let toastTimer = null;
function showToast(msg) {
  const el = $("#toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
}

function saveLocal() {
  try {
    const payload = {
      lang: state.lang,
      theme: state.theme,
      studio: state.studio,
      briefMeta: state.briefMeta,
      lineup: state.lineup
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch (_) {}
}

function loadLocal() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return false;
    const saved = JSON.parse(raw);
    if (saved.lang === "ko" || saved.lang === "en") state.lang = saved.lang;
    if (saved.theme === "dark" || saved.theme === "light") state.theme = saved.theme;
    if (saved.studio && Array.isArray(saved.studio.stops) && saved.studio.stops.length >= 2) {
      state.studio = { ...state.studio, ...saved.studio };
    }
    if (saved.briefMeta) state.briefMeta = { ...state.briefMeta, ...saved.briefMeta };
    if (Array.isArray(saved.lineup)) state.lineup = saved.lineup;
    return true;
  } catch (_) {
    return false;
  }
}

function createLookFromArchetype(arch, opts = {}) {
  const fabricMap = {
    twill_wool: "matte_wool",
    pleated_silk: "liquid_silk",
    sheer_chiffon: "sheer_organza",
    technical_mesh: "technical_nylon",
    eyelet_wool: "matte_wool",
    heavy_boucle: "heavy_boucle",
    woven_linen: "brushed_suede",
    technical_organza: "technical_nylon",
    structured_knit: "matte_wool",
    ribbed_silk: "liquid_silk",
    bias_silk: "liquid_silk",
    tiered_organza: "sheer_organza",
    dense_boucle: "heavy_boucle",
    dotted_tulle: "sheer_organza",
    brushed_suede: "brushed_suede",
    quilted_leather: "heavy_boucle",
    basketweave_tweed: "heavy_boucle",
    graphic_jacquard: "graphic_jacquard",
    lacquered_satin: "liquid_silk",
    sculpted_wool_satin: "graphic_jacquard"
  };
  const frameMap = {
    runway: "runway_tall",
    avant: "runway_tall",
    beauty: "petite_beauty",
    resort: "balanced_lookbook"
  };
  const fabricKey = opts.fabricKey || fabricMap[arch.fabric_family] || "matte_wool";
  const frameKey =
    opts.frameKey ||
    (arch.frame_tag === "curve" ? "curve_sculptural" : arch.frame_tag === "petite" ? "petite_beauty" : frameMap[arch.division_key] || "balanced_lookbook");
  const genderKey = opts.genderKey || arch.gender_presentation || "womenswear";
  const ageKey = opts.ageKey || arch.age_band || "core_25_35";
  const lightingKey = opts.lightingKey || (arch.id === "04" || arch.id === "18" ? "split_gel" : arch.id === "06" ? "chiaroscuro_lowkey" : "editorial_strobe");

  const spec = computeCastingSpec({
    stops: arch.stops,
    fabricKey,
    lightingKey,
    genderKey,
    ageKey,
    frameKey,
    matchScope: state.matchScope,
    mstScale: state.atlas.mst_scale,
    archetypes: state.atlas.archetypes
  });

  return {
    uid: "lk_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 6),
    name: opts.name || `${arch.title} (${genderKey.toUpperCase()})`,
    notes: opts.notes || arch.texture_translation,
    stops: [...arch.stops],
    fabricKey,
    lightingKey,
    genderKey,
    ageKey,
    frameKey,
    mstStrategy: "seed",
    targetMstRange: [...arch.mst_range],
    targetMstLabel: arch.mst_range[0] === arch.mst_range[1] ? `MST ${arch.mst_range[0]}` : `MST ${arch.mst_range[0]}–${arch.mst_range[1]}`,
    thumb: arch.fullbody_img,
    seedId: arch.id,
    metrics: spec.measured,
    spec
  };
}

function loadDemoCapsule(kind) {
  // Multi-division & full MST 1-10 inclusive show arcs using Phase 2 30-model atlas
  const ids = kind === "aw"
    ? ["25", "23", "04", "29", "24", "02", "20", "21"]
    : ["12", "28", "26", "22", "30", "27"];

  state.lineup = ids.map((id) => {
    const arch = state.atlas.archetypes.find((a) => a.id === id);
    return createLookFromArchetype(arch);
  });
  saveLocal();
  renderAll();
}

function applyThemeAndLang() {
  document.documentElement.dataset.theme = state.theme;
  document.documentElement.lang = state.lang;
  $$("[data-i18n]").forEach((el) => {
    const k = el.getAttribute("data-i18n");
    if (k === "themeDark" || k === "themeLight") return;
    el.textContent = t(k);
  });
  $("#btn-theme").textContent = state.theme === "light" ? t("themeDark") : t("themeLight");
  $("#inp-look-name").placeholder = t("phLookName");
  $("#inp-look-notes").placeholder = t("phLookNotes");

  populateSelects();
  renderSeasonalPresets();
}

function populateSelects() {
  const l = state.lang;
  const fabSel = $("#sel-fabric");
  const curFab = state.studio.fabricKey;
  fabSel.innerHTML = Object.values(FABRIC_PROFILES)
    .map((f) => `<option value="${f.key}" ${f.key === curFab ? "selected" : ""}>${esc(f.label[l])}</option>`)
    .join("");

  const ligSel = $("#sel-lighting");
  const curLig = state.studio.lightingKey;
  ligSel.innerHTML = Object.values(LIGHTING_MOODS)
    .map((m) => `<option value="${m.key}" ${m.key === curLig ? "selected" : ""}>${esc(m.label[l])} (${m.kelvin})</option>`)
    .join("");

  const frmSel = $("#sel-frame");
  const curFrm = state.studio.frameKey;
  frmSel.innerHTML = Object.values(FRAME_SPECS)
    .map((fr) => `<option value="${fr.key}" ${fr.key === curFrm ? "selected" : ""}>${esc(fr.label[l])}</option>`)
    .join("");

  $("#sel-division").value = state.studio.genderKey;
  $("#sel-age").value = state.studio.ageKey;
  $("#sel-mst-strategy").value = state.studio.mstStrategy;

  const seedSel = $("#seed-select");
  const seed20 = state.atlas.archetypes.filter((a) => a.pack === "seed-womenswear-20");
  const exp10 = state.atlas.archetypes.filter((a) => a.pack === "atelier-expansion-10");
  const optHtml = (a) => `<option value="${a.id}">${a.id}/30 · ${esc(a.title)} (${esc(a.gender_presentation)} · MST ${a.mst_range[0] === a.mst_range[1] ? a.mst_range[0] : a.mst_range.join("–")})</option>`;
  seedSel.innerHTML =
    `<option value="">${esc(t("seedSelectPlaceholder"))}</option>` +
    `<optgroup label="${l === "ko" ? "Phase 2 확장팩 (21–30: 남성복·논바이너리·시니어·커브·MST 7&10)" : "Phase 2 Expansion (21–30: Menswear · Non-Binary · Mature · Curve · MST 7 & 10)"}">` +
    exp10.map(optHtml).join("") +
    `</optgroup><optgroup label="${l === "ko" ? "시드 그라데이션 (01–20: 여성 에디토리얼)" : "Seed Gradients (01–20: Womenswear Editorial)"}">` +
    seed20.map(optHtml).join("") +
    `</optgroup>`;
}

function renderSeasonalPresets() {
  const l = state.lang;
  $("#seasonal-presets").innerHTML = SEASONAL_PRESETS.map(
    (p) => `
    <button class="chip-btn" type="button" data-preset="${p.id}">
      <span class="chip-dots">${p.stops.map((c) => `<span class="chip-dot" style="background:${c}"></span>`).join("")}</span>
      <span>${esc(p.label[l])}</span>
    </button>`
  ).join("");

  $$("[data-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = SEASONAL_PRESETS.find((x) => x.id === btn.dataset.preset);
      if (!p) return;
      state.studio.stops = [...p.stops];
      state.studio.fabricKey = p.fabric;
      state.studio.lightingKey = p.lighting;
      state.studio.frameKey = p.frame;
      state.studio.lookName = p.label[state.lang];
      state.uploadedThumb = null;
      $("#drop-preview").style.display = "none";
      syncStudioInputs();
      renderStudio();
      saveLocal();
    });
  });
}

function syncStudioInputs() {
  $("#sel-fabric").value = state.studio.fabricKey;
  $("#sel-lighting").value = state.studio.lightingKey;
  $("#sel-division").value = state.studio.genderKey;
  $("#sel-age").value = state.studio.ageKey;
  $("#sel-frame").value = state.studio.frameKey;
  $("#sel-mst-strategy").value = state.studio.mstStrategy;
  $("#inp-look-name").value = state.studio.lookName;
  $("#inp-look-notes").value = state.studio.lookNotes;
  renderStopEditors();
}

function renderStopEditors() {
  const wrap = $("#stops-list");
  wrap.innerHTML = state.studio.stops
    .map(
      (hex, i) => `
    <div class="stop-cell">
      <input class="stop-picker" type="color" value="${hex}" data-stop-idx="${i}" aria-label="Color stop ${i + 1}" />
      <input class="stop-hex" type="text" value="${hex}" data-hex-idx="${i}" maxlength="7" aria-label="HEX stop ${i + 1}" />
    </div>`
    )
    .join("");

  $$("[data-stop-idx]").forEach((inp) => {
    inp.addEventListener("input", (e) => {
      const idx = Number(e.target.dataset.stopIdx);
      const val = normalizeHex(e.target.value);
      state.studio.stops[idx] = val;
      const hexInp = wrap.querySelector(`[data-hex-idx="${idx}"]`);
      if (hexInp) hexInp.value = val;
      renderStudio();
      saveLocal();
    });
  });

  $$("[data-hex-idx]").forEach((inp) => {
    inp.addEventListener("change", (e) => {
      const idx = Number(e.target.dataset.hexIdx);
      const val = normalizeHex(e.target.value);
      state.studio.stops[idx] = val;
      e.target.value = val;
      const pick = wrap.querySelector(`[data-stop-idx="${idx}"]`);
      if (pick) pick.value = val;
      renderStudio();
      saveLocal();
    });
  });

  $("#btn-add-stop").disabled = state.studio.stops.length >= 5;
  $("#btn-remove-stop").disabled = state.studio.stops.length <= 2;
}

function renderLightnessCurve(svgEl, stops, stopsLab) {
  const W = 560, H = 92, padX = 28, padY = 16;
  const n = stopsLab.length;
  const pts = stopsLab.map((s, i) => {
    const x = padX + (i / Math.max(1, n - 1)) * (W - padX * 2);
    const y = padY + (1 - Math.max(0, Math.min(100, s.L)) / 100) * (H - padY * 2);
    return { x, y, L: s.L, hex: stops[i] };
  });
  const pathD = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
  const gridLines = [0, 50, 100]
    .map((lv) => {
      const y = padY + (1 - lv / 100) * (H - padY * 2);
      return `<line x1="${padX}" y1="${y}" x2="${W - padX}" y2="${y}" stroke="currentColor" stroke-opacity="0.14" stroke-dasharray="3 4"/>
              <text x="4" y="${y + 3}" font-size="9" fill="currentColor" fill-opacity="0.5" font-family="var(--font-mono)">${lv}</text>`;
    })
    .join("");
  const dots = pts
    .map(
      (p) => `
    <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="7" fill="${p.hex}" stroke="var(--ink)" stroke-width="1.5"/>
    <text x="${p.x.toFixed(1)}" y="${(p.y < 32 ? p.y + 18 : p.y - 11).toFixed(1)}" text-anchor="middle" font-size="10" fill="currentColor" font-family="var(--font-mono)">${p.L}</text>`
    )
    .join("");

  svgEl.innerHTML = `${gridLines}<path d="${pathD}" fill="none" stroke="var(--accent)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>${dots}`;
}

function getCurrentStudioSpec() {
  return computeCastingSpec({
    stops: state.studio.stops,
    fabricKey: state.studio.fabricKey,
    lightingKey: state.studio.lightingKey,
    genderKey: state.studio.genderKey,
    ageKey: state.studio.ageKey,
    frameKey: state.studio.frameKey,
    matchScope: state.matchScope,
    mstScale: state.atlas.mst_scale,
    archetypes: state.atlas.archetypes
  });
}

function renderStudio() {
  const l = state.lang;
  const spec = getCurrentStudioSpec();
  const m = spec.measured;
  const pr = spec.peerReviewed;
  const eh = spec.editorialHeuristic;

  // Gradient ribbon
  $("#gradient-ribbon").style.background = `linear-gradient(90deg, ${m.stops.join(", ")})`;

  // Metrics
  const boxes = [
    ["ΔL* (Range)", `${m.dL}`],
    ["L* Min–Max", `${m.L_min}–${m.L_max}`],
    ["C* Avg / Max", `${m.C_avg} / ${m.C_max}`],
    ["b* Avg", `${m.b_avg >= 0 ? "+" : ""}${m.b_avg}`],
    ["b* Span", `${m.b_span}`],
    ["Thermal", m.thermalLabel[l]]
  ];
  $("#metrics-strip").innerHTML = boxes
    .map(([k, v]) => `<div class="metric-box"><span class="metric-k">${esc(k)}</span><span class="metric-v">${esc(v)}</span></div>`)
    .join("");
  $("#curve-profile-label").textContent = m.profileLabel[l];
  renderLightnessCurve($("#curve-svg"), m.stops, m.stops_lab);

  // MST Harmony & Contrast
  $("#mst-harmony-val").textContent = pr.mstHarmony.label;
  $("#mst-harmony-desc").textContent =
    l === "ko"
      ? `팔레트 평균 명도·색온도와 자연스럽게 동화 (평균 ΔE00 ≈ ${pr.mstHarmony.topShades[0].avgDE})`
      : `Harmonizes gently with palette luminance & warmth (min avg ΔE00 ≈ ${pr.mstHarmony.topShades[0].avgDE})`;

  $("#mst-contrast-val").textContent = pr.mstContrast.label;
  $("#mst-contrast-desc").textContent =
    l === "ko"
      ? `강한 전경-배경 휘도 분리로 에디토리얼 임팩트 극대화 (|ΔL*| ≈ ${pr.mstContrast.topShades[0].lumContrast})`
      : `Maximizes figure-ground editorial separation (|ΔL*| ≈ ${pr.mstContrast.topShades[0].lumContrast})`;

  const [hLo, hHi] = pr.mstHarmony.levels;
  const [cLo, cHi] = pr.mstContrast.levels;
  $("#mst-strip").innerHTML = pr.mstAllScored
    .map((s) => {
      const inH = s.level >= hLo && s.level <= hHi;
      const inC = s.level >= cLo && s.level <= cHi;
      const cls = inH && inC ? "is-both" : inH ? "is-harmony" : inC ? "is-contrast" : "";
      const tag = inH && inC ? "H+C" : inH ? (l === "ko" ? "조화" : "HARM") : inC ? (l === "ko" ? "대비" : "CONT") : "";
      return `
      <div class="mst-chip ${cls}" title="${esc(l === "ko" ? s.label_ko : s.label_en)} · L*=${s.lab.L} · ITA=${s.lab.ita_deg}° · avg ΔE00=${s.avgDE}">
        <div class="mst-swatch" style="background:${s.hex}"></div>
        <span class="mst-num">${s.level}</span>
        <span class="mst-tag">${tag}</span>
      </div>`;
    })
    .join("");

  $("#facial-contrast-text").textContent = pr.facialContrast[l];
  $("#skin-finish-text").textContent = pr.skinFinish[l];

  // Editorial Heuristic specs
  $("#craft-specs").innerHTML = `
    <div class="form-2col">
      <div class="spec-row">
        <span class="spec-row-k">${esc(t("specDivisionLbl"))}</span>
        <div class="spec-row-v"><strong>${esc(eh.division[l])}</strong> · ${esc(eh.ageSpec[l])}</div>
      </div>
      <div class="spec-row">
        <span class="spec-row-k">${esc(t("specSizeLbl"))}</span>
        <div class="spec-row-v"><strong>${esc(eh.heightSpec[l])}</strong><br/><span style="font-family:var(--font-mono);font-size:12px;color:var(--ink-muted);">${esc(eh.sampleSizeSpec)}</span></div>
      </div>
    </div>
    <div class="form-2col">
      <div class="spec-row">
        <span class="spec-row-k">${esc(t("specLightLbl"))}</span>
        <div class="spec-row-v"><strong>${esc(eh.lightingMood[l])}</strong> · ${esc(eh.kelvin)} · ${l === "ko" ? "대비" : "Ratio"} ${esc(eh.contrastRatio)}</div>
      </div>
      <div class="spec-row">
        <span class="spec-row-k">${esc(t("specModLbl"))}</span>
        <div class="spec-row-v">${esc(eh.lightingMod[l])}</div>
      </div>
    </div>
    <div class="spec-row">
      <span class="spec-row-k">${esc(t("specMoveLbl"))}</span>
      <div class="spec-row-v">${esc(eh.movement[l])}</div>
    </div>
    <div class="spec-row callout-safeguard">
      <span class="spec-row-k">${esc(t("specSafeguardLbl"))}</span>
      <div class="spec-row-v">${esc(eh.deepSkinSafeguard[l])}</div>
    </div>
    <div class="spec-row callout-warn">
      <span class="spec-row-k">${esc(t("specWarningsLbl"))}</span>
      <div class="spec-row-v">${eh.warnings.map((w) => `<div>• ${esc(w[l])}</div>`).join("")}</div>
    </div>
  `;

  // Nearest 3 visual archetypes (30-model atlas)
  $("#nearest-matches").innerHTML = spec.nearestArchetypes
    .map(({ archetype: a, similarity }) => {
      const imgSrc = state.matchView === "portrait" ? a.portrait_img : a.fullbody_img;
      const mstTxt = a.mst_range[0] === a.mst_range[1] ? `MST ${a.mst_range[0]}` : `MST ${a.mst_range[0]}–${a.mst_range[1]}`;
      const badgeTag = a.age_band === "mature_40_60" ? "MATURE" : a.frame_tag === "curve" ? "CURVE" : a.gender_presentation.toUpperCase();
      return `
      <div class="comp-card">
        <div class="comp-media">
          <img src="${imgSrc}" alt="${esc(a.title)} editorial casting reference" loading="lazy" />
          <span class="match-pill">${similarity}% ${l === "ko" ? "유사" : "match"} · ${a.id}/30 · ${badgeTag}</span>
        </div>
        <div class="comp-body">
          <h3 class="comp-title">${esc(a.title)}</h3>
          <div class="comp-meta">${a.height_cm} cm (${a.height_imperial}) · ${mstTxt}</div>
          <div class="look-swatches">${a.stops.map((c) => `<span class="look-swatch" style="background:${c}"></span>`).join("")}</div>
          <div class="comp-actions">
            <button class="btn btn-sm" type="button" data-inspect-id="${a.id}">${esc(t("btnInspect"))}</button>
            <button class="btn btn-sm btn-primary" type="button" data-quick-add="${a.id}">${esc(t("btnQuickAdd"))}</button>
          </div>
        </div>
      </div>`;
    })
    .join("");

  $$("[data-inspect-id]").forEach((btn) =>
    btn.addEventListener("click", () => openCompModal(btn.dataset.inspectId))
  );
  $$("[data-quick-add]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const arch = state.atlas.archetypes.find((x) => x.id === btn.dataset.quickAdd);
      if (!arch) return;
      state.lineup.push(createLookFromArchetype(arch));
      saveLocal();
      renderLineup();
      renderBrief();
      updateNavCounts();
      showToast(t("toastAdded"));
    })
  );
}

function addCurrentStudioToLineup() {
  const spec = getCurrentStudioSpec();
  const strat = state.studio.mstStrategy;
  let targetMstRange, targetMstLabel;
  if (strat === "harmony") {
    targetMstRange = [...spec.peerReviewed.mstHarmony.levels];
    targetMstLabel = `${spec.peerReviewed.mstHarmony.label} (${state.lang === "ko" ? "조화" : "Harmony"})`;
  } else if (strat === "contrast") {
    targetMstRange = [...spec.peerReviewed.mstContrast.levels];
    targetMstLabel = `${spec.peerReviewed.mstContrast.label} (${state.lang === "ko" ? "대비" : "Contrast"})`;
  } else {
    const all = [...spec.peerReviewed.mstHarmony.levels, ...spec.peerReviewed.mstContrast.levels];
    targetMstRange = [Math.min(...all), Math.max(...all)];
    targetMstLabel = `${spec.peerReviewed.mstHarmony.label} / ${spec.peerReviewed.mstContrast.label}`;
  }

  const topMatch = spec.nearestArchetypes[0].archetype;
  const lookNum = String(state.lineup.length + 1).padStart(2, "0");
  state.lineup.push({
    uid: "lk_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 6),
    name: state.studio.lookName.trim() || `Look ${lookNum} — Custom Swatch`,
    notes: state.studio.lookNotes.trim() || FABRIC_PROFILES[state.studio.fabricKey].label[state.lang],
    stops: [...state.studio.stops],
    fabricKey: state.studio.fabricKey,
    lightingKey: state.studio.lightingKey,
    genderKey: state.studio.genderKey,
    ageKey: state.studio.ageKey,
    frameKey: state.studio.frameKey,
    mstStrategy: strat,
    targetMstRange,
    targetMstLabel,
    thumb: state.uploadedThumb || topMatch.fullbody_img,
    seedId: topMatch.id,
    metrics: spec.measured,
    spec
  });
  saveLocal();
  updateNavCounts();
  renderLineup();
  renderBrief();
  showToast(t("toastAdded"));
}

function renderPacingSvg(looks) {
  const svg = $("#pacing-svg");
  const W = 680, H = 156, padL = 34, padR = 24, padT = 18, padB = 26;
  if (looks.length < 2) {
    svg.innerHTML = `<text x="50%" y="52%" text-anchor="middle" fill="var(--ink-muted)" font-size="13">${esc(t("pacingEmpty"))}</text>`;
    return;
  }
  const yOf = (L) => padT + (1 - Math.max(0, Math.min(100, L)) / 100) * (H - padT - padB);
  const xOf = (i) => padL + (i / (looks.length - 1)) * (W - padL - padR);

  const grid = [0, 25, 50, 75, 100]
    .map((lv) => {
      const y = yOf(lv);
      return `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="currentColor" stroke-opacity="0.12" stroke-dasharray="3 4"/>
              <text x="4" y="${y + 3}" font-size="9.5" fill="currentColor" fill-opacity="0.5" font-family="var(--font-mono)">${lv}</text>`;
    })
    .join("");

  const rangeBars = looks
    .map((lk, i) => {
      const x = xOf(i);
      const y1 = yOf(lk.metrics.L_max);
      const y2 = yOf(lk.metrics.L_min);
      return `<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke="var(--accent)" stroke-opacity="0.34" stroke-width="5" stroke-linecap="round"/>`;
    })
    .join("");

  const avgPath = looks
    .map((lk, i) => `${i === 0 ? "M" : "L"}${xOf(i).toFixed(1)},${yOf(lk.metrics.L_avg).toFixed(1)}`)
    .join(" ");

  const nodes = looks
    .map((lk, i) => {
      const x = xOf(i);
      const y = yOf(lk.metrics.L_avg);
      const midHex = lk.stops[Math.floor(lk.stops.length / 2)] || lk.stops[0];
      return `
      <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="6.5" fill="${midHex}" stroke="var(--ink)" stroke-width="1.6"/>
      <text x="${x.toFixed(1)}" y="${H - 6}" text-anchor="middle" font-size="10" fill="currentColor" fill-opacity="0.7" font-family="var(--font-mono)">L${String(i + 1).padStart(2, "0")}</text>`;
    })
    .join("");

  svg.innerHTML = `${grid}${rangeBars}<path d="${avgPath}" fill="none" stroke="var(--ink)" stroke-width="2.2" stroke-linejoin="round"/>${nodes}`;
}

function renderLineup() {
  const l = state.lang;
  const audit = auditLineup(state.lineup, state.atlas.mst_scale);
  renderPacingSvg(state.lineup);

  // Pacing alerts
  const pAlerts = $("#pacing-alerts");
  if (state.lineup.length < 2) {
    pAlerts.innerHTML = "";
  } else if (audit.pacingAlerts.length === 0) {
    pAlerts.innerHTML = `<div class="spec-row callout-ok" style="font-size:12.5px;">✓ ${esc(t("pacingOk"))}</div>`;
  } else {
    pAlerts.innerHTML = audit.pacingAlerts
      .map((a) => `<div class="spec-row callout-warn" style="font-size:12.5px;">! ${esc(a[l])}</div>`)
      .join("");
  }

  // MST 1-10 Histogram
  const maxC = Math.max(1, ...audit.mstCounts.map((x) => x.count));
  $("#mst-hist").innerHTML = audit.mstCounts
    .map((b) => {
      const hPct = b.count === 0 ? 8 : Math.max(18, Math.round((b.count / maxC) * 76));
      return `
      <div class="hist-col" title="MST ${b.level}: ${b.count}">
        <span class="hist-cnt">${b.count || ""}</span>
        <div class="hist-bar" style="height:${hPct}px;background:${b.hex};opacity:${b.count ? 1 : 0.35};"></div>
        <span class="hist-lbl">${b.level}</span>
      </div>`;
    })
    .join("");

  $("#band-summary").innerHTML = `
    <span class="tier-badge tier-measured">${esc(t("bandLight"))}: ${audit.bandCounts.light}</span>
    <span class="tier-badge tier-reviewed">${esc(t("bandMedium"))}: ${audit.bandCounts.medium}</span>
    <span class="tier-badge tier-heuristic">${esc(t("bandDeep"))}: ${audit.bandCounts.deep}</span>
  `;

  const dAlerts = $("#diversity-alerts");
  if (state.lineup.length < 3) {
    dAlerts.innerHTML = "";
  } else if (audit.diversityFlags.length === 0) {
    dAlerts.innerHTML = `<div class="spec-row callout-ok" style="font-size:12.5px;">✓ ${esc(t("diversityOk"))}</div>`;
  } else {
    dAlerts.innerHTML = audit.diversityFlags
      .map((f) => `<div class="spec-row callout-warn" style="font-size:12.5px;">! ${esc(f[l])}</div>`)
      .join("");
  }

  // Lineup List
  const list = $("#lineup-list");
  if (state.lineup.length === 0) {
    list.innerHTML = `
      <div class="panel" style="text-align:center;padding:42px 24px;">
        <h3 class="panel-title" style="margin-bottom:6px;">${esc(t("lineupEmptyTitle"))}</h3>
        <p style="margin:0;color:var(--ink-muted);">${esc(t("lineupEmptySub"))}</p>
      </div>`;
    return;
  }

  list.innerHTML = state.lineup
    .map((lk, idx) => {
      const eh = lk.spec.editorialHeuristic;
      return `
      <div class="look-row">
        <div class="look-idx">${String(idx + 1).padStart(2, "0")}</div>
        <img class="look-thumb" src="${lk.thumb}" alt="${esc(lk.name)}" />
        <div>
          <div class="look-swatches">${lk.stops.map((c) => `<span class="look-swatch" style="background:${c}" title="${c}"></span>`).join("")}</div>
          <div style="font-weight:600;font-size:15px;margin-bottom:2px;">${esc(lk.name)}</div>
          <div style="font-family:var(--font-mono);font-size:11.5px;color:var(--ink-muted);margin-bottom:4px;">
            ${esc(eh.division[l])} · ${esc(eh.ageSpec[l])} · <strong>${esc(lk.targetMstLabel)}</strong> · ΔL* ${lk.metrics.dL} · L_avg ${lk.metrics.L_avg} · C_avg ${lk.metrics.C_avg}
          </div>
          <div style="font-size:12.5px;color:var(--ink-muted);">${esc(lk.notes)}</div>
        </div>
        <div class="look-row-actions">
          <button class="btn btn-sm btn-ghost" type="button" data-move-up="${idx}" ${idx === 0 ? "disabled" : ""} title="${esc(t("btnMoveUp"))}">↑</button>
          <button class="btn btn-sm btn-ghost" type="button" data-move-down="${idx}" ${idx === state.lineup.length - 1 ? "disabled" : ""} title="${esc(t("btnMoveDown"))}">↓</button>
          <button class="btn btn-sm" type="button" data-load-look="${idx}">${esc(t("btnEditStudio"))}</button>
          <button class="btn btn-sm btn-ghost" type="button" data-rm-look="${idx}">${esc(t("btnRemove"))}</button>
        </div>
      </div>`;
    })
    .join("");

  $$("[data-move-up]").forEach((b) =>
    b.addEventListener("click", () => {
      const i = Number(b.dataset.moveUp);
      if (i > 0) {
        [state.lineup[i - 1], state.lineup[i]] = [state.lineup[i], state.lineup[i - 1]];
        saveLocal(); renderLineup(); renderBrief();
      }
    })
  );
  $$("[data-move-down]").forEach((b) =>
    b.addEventListener("click", () => {
      const i = Number(b.dataset.moveDown);
      if (i < state.lineup.length - 1) {
        [state.lineup[i + 1], state.lineup[i]] = [state.lineup[i], state.lineup[i + 1]];
        saveLocal(); renderLineup(); renderBrief();
      }
    })
  );
  $$("[data-load-look]").forEach((b) =>
    b.addEventListener("click", () => {
      const lk = state.lineup[Number(b.dataset.loadLook)];
      if (!lk) return;
      state.studio = {
        stops: [...lk.stops],
        fabricKey: lk.fabricKey,
        lightingKey: lk.lightingKey,
        genderKey: lk.genderKey,
        ageKey: lk.ageKey,
        frameKey: lk.frameKey,
        mstStrategy: lk.mstStrategy === "seed" ? "dual" : lk.mstStrategy,
        lookName: lk.name,
        lookNotes: lk.notes
      };
      syncStudioInputs();
      renderStudio();
      switchWorkspace("studio");
    })
  );
  $$("[data-rm-look]").forEach((b) =>
    b.addEventListener("click", () => {
      state.lineup.splice(Number(b.dataset.rmLook), 1);
      saveLocal(); updateNavCounts(); renderLineup(); renderBrief();
    })
  );
}

function renderBrief() {
  const l = state.lang;
  const meta = state.briefMeta;
  const audit = auditLineup(state.lineup, state.atlas.mst_scale);
  const today = new Date().toISOString().slice(0, 10);

  const rowsHtml = state.lineup.length
    ? state.lineup
        .map((lk, idx) => {
          const eh = lk.spec.editorialHeuristic;
          const pr = lk.spec.peerReviewed;
          return `
          <tr>
            <td style="font-family:var(--font-mono);font-weight:600;white-space:nowrap;">${String(idx + 1).padStart(2, "0")}</td>
            <td>
              <div style="font-weight:600;margin-bottom:4px;">${esc(lk.name)}</div>
              <div class="look-swatches">${lk.stops.map((c) => `<span class="look-swatch" style="background:${c}"></span>`).join("")}</div>
              <div style="font-family:var(--font-mono);font-size:10.5px;color:var(--ink-muted);">${lk.stops.join(" · ")}</div>
              <div style="font-family:var(--font-mono);font-size:10.5px;margin-top:2px;">ΔL* ${lk.metrics.dL} · L_avg ${lk.metrics.L_avg} · C_avg ${lk.metrics.C_avg} · b_span ${lk.metrics.b_span}</div>
            </td>
            <td>
              <div><strong>${esc(eh.division[l])}</strong> · ${esc(eh.ageSpec[l])}</div>
              <div style="margin-top:2px;">${esc(eh.heightSpec[l])}</div>
              <div style="font-family:var(--font-mono);font-size:11px;color:var(--ink-muted);">${esc(eh.sampleSizeSpec)}</div>
              <div style="margin-top:4px;"><strong>${esc(lk.targetMstLabel)}</strong></div>
              <div style="font-size:11.5px;color:var(--ink-muted);margin-top:2px;">${esc(pr.facialContrast[l])}</div>
            </td>
            <td>
              <div><strong>${esc(eh.lightingMood[l])}</strong> (${esc(eh.kelvin)}, ${esc(eh.contrastRatio)})</div>
              <div style="font-size:11.5px;margin-top:2px;">${esc(pr.skinFinish[l])}</div>
              <div style="font-size:11.5px;color:var(--ink-muted);margin-top:3px;">${esc(eh.movement[l])}</div>
              ${lk.notes ? `<div style="font-size:11.5px;margin-top:3px;font-style:italic;">Note: ${esc(lk.notes)}</div>` : ""}
            </td>
          </tr>`;
        })
        .join("")
    : `<tr><td colspan="4" style="text-align:center;color:var(--ink-muted);padding:20px;">${esc(t("lineupEmptyTitle"))}</td></tr>`;

  const fwaText = l === "ko" ? state.atlas.legal_ethics.fwa_note_ko : state.atlas.legal_ethics.fwa_note_en;

  // Optional Casting Wall Option Holds summary (metadata only — zero real photos exported)
  const activeHolds = state.wall.talents.filter((x) => x.status !== "pass");
  const wallSectionHtml = activeHolds.length
    ? `
    <h3 class="panel-title" style="font-size:19px;margin:18px 0 6px;">${esc(t("briefWallTitle"))}</h3>
    <table class="brief-table">
      <thead>
        <tr>
          <th>Talent / Code</th>
          <th>Agency</th>
          <th>Assigned Look</th>
          <th>Status</th>
          <th>Sampled MST · |ΔL*| · Fit</th>
          <th>Notes</th>
        </tr>
      </thead>
      <tbody>
        ${activeHolds
          .map((tl) => {
            const st = WALL_STATUS_META[tl.status] || WALL_STATUS_META.shortlist;
            const lk = state.lineup[tl.assignedLookIdx] || state.lineup[0];
            const ev = evaluateWallMatch(tl.sampledHex, lk ? lk.stops : state.studio.stops, state.atlas.mst_scale);
            const lkLabel = lk ? `L${String((tl.assignedLookIdx ?? 0) + 1).padStart(2, "0")} ${lk.name}` : "Studio Palette";
            return `
            <tr>
              <td><strong>${esc(tl.name)}</strong>${tl.isDemo ? " <span style='font-size:10px;color:var(--ink-faint);'>(Demo)</span>" : ""}</td>
              <td>${esc(tl.agency || "—")}</td>
              <td>${esc(lkLabel)}</td>
              <td><span class="status-pill ${st.cls}">${esc(st[l])}</span></td>
              <td style="font-family:var(--font-mono);font-size:11px;">MST ${ev.nearestMst.level} · |ΔL*| ${ev.deltaL} · ${esc(ev.fitLabel[l])}</td>
              <td>${esc(tl.notes || "—")}</td>
            </tr>`;
          })
          .join("")}
      </tbody>
    </table>`
    : "";

  $("#brief-sheet").innerHTML = `
    <div class="brief-masthead">
      <div>
        <span class="section-label" style="margin:0;">${esc(t("briefDocTag"))}</span>
        <h2 class="brief-brand">${esc(meta.brand || "UNTITLED HOUSE")}</h2>
        <div style="color:var(--ink-muted);margin-top:3px;">${esc(meta.season)} · ${esc(meta.format)}</div>
      </div>
      <div style="text-align:right;font-family:var(--font-mono);font-size:11.5px;color:var(--ink-muted);">
        <div>DATE: ${today}</div>
        <div>LOOKS: ${state.lineup.length}</div>
        <div>CHROMA CASTING ATELIER v2.0</div>
      </div>
    </div>

    <div class="brief-meta-grid">
      <div><span class="section-label">${esc(t("formDates"))}</span><div>${esc(meta.dates)}</div></div>
      <div><span class="section-label">${esc(t("formUsage"))}</span><div>${esc(meta.usage)}</div></div>
      <div><span class="section-label">${esc(t("formContact"))}</span><div>${esc(meta.contact)}</div></div>
    </div>

    <div style="margin-bottom:20px;">
      <span class="section-label">${esc(t("formSummary"))}</span>
      <p style="margin:0;">${esc(meta.summary)}</p>
    </div>

    <div style="margin-bottom:20px;padding:12px 14px;background:var(--bg-subtle);border-radius:10px;border:1px solid var(--line);">
      <span class="section-label">${esc(t("briefRosterSummary"))}</span>
      <div style="display:flex;gap:14px;flex-wrap:wrap;font-family:var(--font-mono);font-size:12px;">
        <span>Total Looks: <strong>${audit.totalLooks}</strong></span>
        <span>${esc(t("bandLight"))}: <strong>${audit.bandCounts.light}</strong></span>
        <span>${esc(t("bandMedium"))}: <strong>${audit.bandCounts.medium}</strong></span>
        <span>${esc(t("bandDeep"))}: <strong>${audit.bandCounts.deep}</strong></span>
        <span>Womenswear: <strong>${audit.genderCounts.womenswear}</strong> · Menswear: <strong>${audit.genderCounts.menswear}</strong> · Non-Binary: <strong>${audit.genderCounts.nonbinary}</strong></span>
      </div>
    </div>

    <h3 class="panel-title" style="font-size:20px;margin-bottom:6px;">${esc(t("briefBreakdownTitle"))}</h3>
    <table class="brief-table">
      <thead>
        <tr>
          <th>#</th>
          <th>${esc(t("briefColPalette"))}</th>
          <th>${esc(t("briefColTalent"))}</th>
          <th>${esc(t("briefColDirection"))}</th>
        </tr>
      </thead>
      <tbody>${rowsHtml}</tbody>
    </table>
    ${wallSectionHtml}

    <div class="spec-row callout-safeguard" style="margin-bottom:18px;">
      <span class="spec-row-k">${esc(t("briefLegendTitle"))}</span>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin:6px 0 8px;">
        <span class="tier-badge tier-measured">${esc(t("tierMeasured"))}</span>
        <span class="tier-badge tier-reviewed">${esc(t("tierReviewed"))}</span>
        <span class="tier-badge tier-heuristic">${esc(t("tierHeuristic"))}</span>
      </div>
      <div style="font-size:12.5px;">${esc(fwaText)}</div>
    </div>

    <div>
      <span class="section-label">${esc(t("briefRefsTitle"))}</span>
      <ol class="refs-list">
        ${state.atlas.references.map((r) => `<li>${esc(r)}</li>`).join("")}
      </ol>
    </div>
  `;
}

function buildBriefMarkdown() {
  const l = state.lang;
  const m = state.briefMeta;
  const audit = auditLineup(state.lineup, state.atlas.mst_scale);
  const lines = [
    `# Casting Brief & Breakdown Sheet — ${m.brand}`,
    ``,
    `- **Season:** ${m.season}`,
    `- **Format:** ${m.format}`,
    `- **Schedule:** ${m.dates}`,
    `- **Usage & Exclusivity:** ${m.usage}`,
    `- **Contact:** ${m.contact}`,
    `- **Total Looks:** ${audit.totalLooks} (MST Light 1–3: ${audit.bandCounts.light} · Medium 4–6: ${audit.bandCounts.medium} · Deep 7–10: ${audit.bandCounts.deep})`,
    ``,
    `## Creative Direction`,
    m.summary,
    ``,
    `## Look-by-Look Casting Breakdown`,
    `| # | Look | Palette (HEX) | CIELAB (ΔL* / L_avg / C_avg) | Division · Frame · Height | Target MST | HMU, Lighting & Movement |`,
    `|---|---|---|---|---|---|---|`
  ];

  state.lineup.forEach((lk, idx) => {
    const eh = lk.spec.editorialHeuristic;
    const hmu = `${eh.lightingMood[l]} (${eh.kelvin}, ${eh.contrastRatio}); ${lk.spec.peerReviewed.skinFinish[l]}; ${eh.movement[l]}`.replaceAll("|", "/");
    lines.push(
      `| ${String(idx + 1).padStart(2, "0")} | ${lk.name.replaceAll("|", "/")} | \`${lk.stops.join(" ")}\` | ${lk.metrics.dL} / ${lk.metrics.L_avg} / ${lk.metrics.C_avg} | ${eh.division[l]} · ${eh.ageSpec[l]} · ${eh.heightSpec[l]} (${eh.sampleSizeSpec}) | ${lk.targetMstLabel} | ${hmu} |`
    );
  });

  const activeHolds = state.wall.talents.filter((x) => x.status !== "pass");
  if (activeHolds.length) {
    lines.push(
      ``,
      `## Casting Wall Option Holds (Text Metadata Only — No Private Images Included)`,
      `| Talent / Code | Agency | Assigned Look | Status | Sampled MST · |ΔL*| | Notes |`,
      `|---|---|---|---|---|---|`
    );
    activeHolds.forEach((tl) => {
      const st = WALL_STATUS_META[tl.status] || WALL_STATUS_META.shortlist;
      const lk = state.lineup[tl.assignedLookIdx] || state.lineup[0];
      const ev = evaluateWallMatch(tl.sampledHex, lk ? lk.stops : state.studio.stops, state.atlas.mst_scale);
      const lkLabel = lk ? `L${String((tl.assignedLookIdx ?? 0) + 1).padStart(2, "0")} ${lk.name}` : "Studio Palette";
      lines.push(
        `| ${tl.name.replaceAll("|", "/")} | ${(tl.agency || "—").replaceAll("|", "/")} | ${lkLabel.replaceAll("|", "/")} | ${st[l]} | MST ${ev.nearestMst.level} · |ΔL*| ${ev.deltaL} | ${(tl.notes || "—").replaceAll("|", "/")} |`
      );
    });
  }

  lines.push(
    ``,
    `## Epistemic Provenance & Ethical AI Reference Notice`,
    `- **MEASURED (CIE D65):** Exact CIELAB ΔL*, L*, C*, b* metrics and CIEDE2000 distances.`,
    `- **PEER-REVIEWED (15 DOIs):** Monk Skin Tone 1–10 framework (Heldreth et al., 2024), facial contrast (Russell, 2009), skin-clothing harmony (Perrett & Sprengelmeyer, 2021), color emotion & texture perception.`,
    `- **HEURISTIC (Studio Craft):** Lighting Kelvin/ratios, HMU prep, and walk direction.`,
    `- **Legal / Ethics:** ${l === "ko" ? state.atlas.legal_ethics.fwa_note_ko : state.atlas.legal_ethics.fwa_note_en}`,
    ``,
    `## References`,
    ...state.atlas.references.map((r) => `- ${r}`)
  );
  return lines.join("\n");
}

function buildAgencyEmail() {
  const l = state.lang;
  const m = state.briefMeta;
  const header =
    l === "ko"
      ? `제목: [CASTING BRIEF] ${m.brand} — ${m.season} (${m.format})\n\n안녕하세요,\n${m.brand} ${m.season} 캐스팅 요청서 공유드립니다.\n`
      : `Subject: [CASTING BRIEF] ${m.brand} — ${m.season} (${m.format})\n\nHello,\nPlease find our pre-production casting brief for ${m.brand} (${m.season}) below.\n`;

  const metaBlock = [
    `• Format: ${m.format}`,
    `• Dates: ${m.dates}`,
    `• Usage / Territory: ${m.usage}`,
    `• Contact: ${m.contact}`,
    `• Direction: ${m.summary}`,
    ``,
    `LOOKS (${state.lineup.length}):`
  ];

  const lookLines = state.lineup.map((lk, idx) => {
    const eh = lk.spec.editorialHeuristic;
    return `${String(idx + 1).padStart(2, "0")}. ${lk.name} — ${eh.division[l]} (${eh.ageSpec[l]}), ${eh.heightSpec[l]}, ${eh.sampleSizeSpec}, Target ${lk.targetMstLabel} | Palette ${lk.stops.join(", ")} (ΔL* ${lk.metrics.dL}) | Lighting: ${eh.lightingMood[l]} ${eh.kelvin}`;
  });

  const activeHolds = state.wall.talents.filter((x) => x.status !== "pass");
  const holdLines = activeHolds.length
    ? [
        ``,
        `CURRENT OPTION HOLDS (${activeHolds.length} — text metadata only):`,
        ...activeHolds.map((tl) => {
          const st = WALL_STATUS_META[tl.status] || WALL_STATUS_META.shortlist;
          const lk = state.lineup[tl.assignedLookIdx] || state.lineup[0];
          const lkLabel = lk ? `L${String((tl.assignedLookIdx ?? 0) + 1).padStart(2, "0")} ${lk.name}` : "Studio";
          return `• [${st[l]}] ${tl.name} (${tl.agency || "Independent"}) → ${lkLabel}${tl.notes ? " — " + tl.notes : ""}`;
        })
      ]
    : [];

  const footer = `\nNote: ${l === "ko" ? state.atlas.legal_ethics.fwa_note_ko : state.atlas.legal_ethics.fwa_note_en}\nGenerated locally via Chroma Casting Atelier.`;
  return [header, ...metaBlock, ...lookLines, ...holdLines, footer].join("\n");
}

function renderAtlasModal() {
  const l = state.lang;
  const list = state.atlas.archetypes.filter((a) => {
    const f = state.atlasFilter;
    const divOk =
      f === "all" ||
      (f === "womenswear" && a.gender_presentation === "womenswear") ||
      (f === "menswear" && a.gender_presentation === "menswear") ||
      (f === "nonbinary" && a.gender_presentation === "nonbinary") ||
      (f === "mature" && a.age_band === "mature_40_60") ||
      (f === "curve" && a.frame_tag === "curve");
    const mf = state.atlasMstFilter;
    const [lo, hi] = a.mst_range;
    const mstOk =
      mf === "all" ||
      (mf === "light" && lo <= 3) ||
      (mf === "medium" && hi >= 4 && lo <= 6) ||
      (mf === "deep" && hi >= 7);
    return divOk && mstOk;
  });

  $("#atlas-grid").innerHTML = list.length
    ? list
        .map((a) => {
          const mstTxt = a.mst_range[0] === a.mst_range[1] ? `MST ${a.mst_range[0]}` : `MST ${a.mst_range[0]}–${a.mst_range[1]}`;
          const tag = a.age_band === "mature_40_60" ? "MATURE" : a.frame_tag === "curve" ? "CURVE" : a.gender_presentation.toUpperCase();
          return `
          <div class="comp-card">
            <div class="comp-media">
              <img src="${a.portrait_img}" alt="${esc(a.title)}" loading="lazy" />
              <span class="match-pill">${a.id}/30 · ${tag}</span>
            </div>
            <div class="comp-body">
              <h3 class="comp-title" style="font-size:17px;">${esc(a.title)}</h3>
              <div class="comp-meta">${a.height_cm} cm (${a.height_imperial}) · ${mstTxt}</div>
              <div class="look-swatches">${a.stops.map((c) => `<span class="look-swatch" style="background:${c}"></span>`).join("")}</div>
              <div class="comp-actions">
                <button class="btn btn-sm" type="button" data-atlas-inspect="${a.id}">${esc(t("btnInspect"))}</button>
                <button class="btn btn-sm btn-primary" type="button" data-atlas-push="${a.id}">${esc(t("btnQuickAdd"))}</button>
              </div>
            </div>
          </div>`;
        })
        .join("")
    : `<div style="grid-column:1/-1;text-align:center;padding:32px;color:var(--ink-muted);">${l === "ko" ? "선택한 조건에 맞는 아키타입이 없습니다." : "No archetypes match the active division + MST filters."}</div>`;

  $$("[data-atlas-inspect]").forEach((b) =>
    b.addEventListener("click", () => {
      $("#modal-atlas").classList.remove("open");
      openCompModal(b.dataset.atlasInspect);
    })
  );
  $$("[data-atlas-push]").forEach((b) =>
    b.addEventListener("click", () => {
      const arch = state.atlas.archetypes.find((x) => x.id === b.dataset.atlasPush);
      if (!arch) return;
      state.lineup.push(createLookFromArchetype(arch));
      saveLocal(); updateNavCounts(); renderLineup(); renderBrief();
      showToast(t("toastAdded"));
    })
  );
}

function openCompModal(id) {
  const arch = state.atlas.archetypes.find((x) => x.id === id);
  if (!arch) return;
  const l = state.lang;
  const mstTxt = arch.mst_range[0] === arch.mst_range[1] ? `MST ${arch.mst_range[0]}` : `MST ${arch.mst_range[0]}–${arch.mst_range[1]}`;
  $("#comp-modal-title").textContent = `${arch.id}/30 · ${arch.title} — ${arch.casting_category}`;

  $("#comp-modal-body").innerHTML = `
    <div class="comp-modal-split">
      <div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <img src="${arch.portrait_img}" alt="${esc(arch.title)} portrait" style="border-radius:10px;border:1px solid var(--line);aspect-ratio:3/4;object-fit:cover;" />
          <img src="${arch.fullbody_img}" alt="${esc(arch.title)} full-body" style="border-radius:10px;border:1px solid var(--line);aspect-ratio:3/4;object-fit:cover;" />
        </div>
        <div class="look-swatches" style="margin-top:10px;">
          ${arch.stops.map((c) => `<span class="look-swatch" style="width:44px;height:18px;background:${c}" title="${c}"></span>`).join("")}
        </div>
        <div style="font-family:var(--font-mono);font-size:11px;color:var(--ink-muted);margin-top:4px;">
          ${arch.stops.join(" · ")}<br/>
          ΔL* ${arch.cielab.dL} · L_avg ${arch.cielab.L_avg} · C_avg ${arch.cielab.C_avg} · b_span ${arch.cielab.b_span}
        </div>
        <div style="display:flex;gap:8px;margin-top:14px;">
          <button class="btn btn-sm" id="comp-load-studio" type="button">${esc(t("btnLoadInStudio"))}</button>
          <button class="btn btn-sm btn-primary" id="comp-add-lineup" type="button">${esc(t("btnAddFromModal"))}</button>
        </div>
      </div>

      <div class="spec-rows">
        <div class="spec-row">
          <span class="spec-row-k">${esc(t("specSizeLbl"))}</span>
          <div class="spec-row-v"><strong>${arch.height_cm} cm (${arch.height_imperial})</strong> · ${esc(arch.sample_frame[l])} · <strong>${mstTxt}</strong></div>
        </div>
        <div class="spec-row">
          <span class="spec-row-k">Skin &amp; Face Archetype</span>
          <div class="spec-row-v">${esc(arch.skin)}<br/><span style="color:var(--ink-muted);">${esc(arch.face)}</span></div>
        </div>
        <div class="spec-row">
          <span class="spec-row-k">${esc(t("specLightLbl"))} &amp; HMU</span>
          <div class="spec-row-v">${esc(arch.lighting_hmu[l])}</div>
        </div>
        <div class="spec-row">
          <span class="spec-row-k">${esc(t("specMoveLbl"))}</span>
          <div class="spec-row-v">${esc(arch.movement[l])}</div>
        </div>
        <div class="spec-row callout-warn">
          <span class="spec-row-k">${esc(t("specWarningsLbl"))}</span>
          <div class="spec-row-v">${esc(arch.avoid[l])}</div>
        </div>
      </div>
    </div>
  `;

  $("#comp-load-studio").addEventListener("click", () => {
    state.studio.stops = [...arch.stops];
    state.studio.genderKey = arch.gender_presentation || "womenswear";
    state.studio.ageKey = arch.age_band || "core_25_35";
    state.studio.lookName = `${arch.title} — Custom Study`;
    state.studio.lookNotes = arch.texture_translation;
    state.uploadedThumb = arch.fullbody_img;
    syncStudioInputs();
    renderStudio();
    $("#modal-comp").classList.remove("open");
    switchWorkspace("studio");
  });

  $("#comp-add-lineup").addEventListener("click", () => {
    state.lineup.push(createLookFromArchetype(arch));
    saveLocal(); updateNavCounts(); renderLineup(); renderBrief();
    $("#modal-comp").classList.remove("open");
    showToast(t("toastAdded"));
  });

  $("#modal-comp").classList.add("open");
}

function handleSwatchImageFile(file) {
  if (!file || !file.type.startsWith("image/")) return;
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      // Downsample cleanly onto offscreen local canvas (max 96px) for fast CIELAB k-means++
      const scale = Math.min(1, 96 / Math.max(img.width, img.height));
      const w = Math.max(12, Math.round(img.width * scale));
      const h = Math.max(12, Math.round(img.height * scale));
      const c = document.createElement("canvas");
      c.width = w; c.height = h;
      const ctx = c.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(img, 0, 0, w, h);
      const rgba = ctx.getImageData(0, 0, w, h).data;
      const stops = extractPaletteFromRgba(rgba, w, h, 5);

      // Save small thumbnail strictly in local memory
      const tc = document.createElement("canvas");
      const ts = Math.min(1, 180 / Math.max(img.width, img.height));
      tc.width = Math.max(32, Math.round(img.width * ts));
      tc.height = Math.max(32, Math.round(img.height * ts));
      tc.getContext("2d").drawImage(img, 0, 0, tc.width, tc.height);
      state.uploadedThumb = tc.toDataURL("image/jpeg", 0.82);

      state.studio.stops = stops;
      state.studio.lookName = file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ");
      $("#drop-preview-img").src = state.uploadedThumb;
      $("#drop-preview-name").textContent = file.name;
      $("#drop-preview-meta").textContent = `${img.width}×${img.height} px · ${stops.join(" · ")}`;
      $("#drop-preview").style.display = "flex";

      syncStudioInputs();
      renderStudio();
      saveLocal();
      showToast(t("toastExtracted"));
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
}

function getActiveWallLook() {
  if (state.lineup.length === 0) {
    return {
      name: state.studio.lookName || "Studio Swatch",
      stops: [...state.studio.stops],
      metrics: getCurrentStudioSpec().measured,
      idx: -1
    };
  }
  const idx = Math.max(0, Math.min(state.lineup.length - 1, state.wall.activeLookIdx));
  state.wall.activeLookIdx = idx;
  return { ...state.lineup[idx], idx };
}

function createWallTalentFromImageSrc({ src, name, agency = "", notes = "", status = "shortlist", assignedLookIdx = 0, isDemo = false }) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      // Create compact local read-only RGBA buffer for instant interactive Eyedropper sampling (never mutates photo)
      const scale = Math.min(1, 220 / Math.max(img.width, img.height));
      const bw = Math.max(24, Math.round(img.width * scale));
      const bh = Math.max(24, Math.round(img.height * scale));
      const c = document.createElement("canvas");
      c.width = bw; c.height = bh;
      const ctx = c.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(img, 0, 0, bw, bh);
      const rgba = ctx.getImageData(0, 0, bw, bh).data;
      // Default sample at upper-center face region (0.50, 0.28)
      const sample = samplePatchFromRgba(rgba, bw, bh, 0.5, 0.28, 6);
      resolve({
        tid: "tl_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 6),
        name,
        agency,
        notes,
        status,
        assignedLookIdx,
        isDemo,
        src,
        sampleNx: 0.5,
        sampleNy: 0.28,
        sampledHex: sample.hex,
        _rgba: rgba,
        _bw: bw,
        _bh: bh
      });
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

async function handleWallFiles(fileList) {
  const files = Array.from(fileList || []).filter((f) => f.type.startsWith("image/"));
  if (!files.length) return;
  const activeIdx = Math.max(0, state.wall.activeLookIdx);
  for (const file of files) {
    const url = URL.createObjectURL(file);
    const cleanName = file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ");
    const tl = await createWallTalentFromImageSrc({
      src: url,
      name: cleanName,
      agency: "Local Agency Digital",
      status: "shortlist",
      assignedLookIdx: activeIdx,
      isDemo: false
    });
    if (tl) state.wall.talents.unshift(tl);
  }
  updateNavCounts();
  renderWall();
  renderBrief();
  showToast(t("toastWallLoaded"));
}

async function loadWallDemoPlates() {
  const demoDefs = [
    { id: "21", agency: "Atelier Demo · Menswear", status: "confirmed", notes: "188 cm · Confirms EU 48 sample fit · MST 10 safeguard ready", lookIdx: 0 },
    { id: "22", agency: "Atelier Demo · Curve", status: "opt1", notes: "176 cm · EU 44 sculptural drape · 1st Option held", lookIdx: Math.min(3, Math.max(0, state.lineup.length - 1)) },
    { id: "23", agency: "Atelier Demo · Mature", status: "opt1", notes: "174 cm · Natural silver bob · Quiet-luxury campaign fit", lookIdx: 0 },
    { id: "28", agency: "Atelier Demo · Seoul", status: "opt2", notes: "186 cm · Minimalist celadon tailoring", lookIdx: Math.min(1, Math.max(0, state.lineup.length - 1)) },
    { id: "29", agency: "Atelier Demo · Non-Binary", status: "shortlist", notes: "177 cm · Broad sculptural L-XL couture presence", lookIdx: Math.min(5, Math.max(0, state.lineup.length - 1)) }
  ];
  const created = [];
  for (const d of demoDefs) {
    const arch = state.atlas.archetypes.find((a) => a.id === d.id);
    if (!arch) continue;
    const tl = await createWallTalentFromImageSrc({
      src: arch.portrait_img,
      name: `${arch.title} (Demo #${arch.id})`,
      agency: d.agency,
      notes: d.notes,
      status: d.status,
      assignedLookIdx: d.lookIdx,
      isDemo: true
    });
    if (tl) created.push(tl);
  }
  state.wall.talents = created;
  updateNavCounts();
  renderWall();
  renderBrief();
  showToast(t("toastWallDemo"));
}

function renderWall() {
  const l = state.lang;
  // Populate Look Selector
  const lookSel = $("#wall-look-select");
  if (state.lineup.length) {
    lookSel.innerHTML = state.lineup
      .map((lk, i) => `<option value="${i}" ${i === state.wall.activeLookIdx ? "selected" : ""}>L${String(i + 1).padStart(2, "0")} · ${esc(lk.name)}</option>`)
      .join("");
  } else {
    lookSel.innerHTML = `<option value="-1">${esc(state.studio.lookName || "Studio Swatch")}</option>`;
  }
  $("#wall-frame-mode").value = state.wall.frameMode;

  const activeLook = getActiveWallLook();
  $("#wall-stage-bar").innerHTML = `
    <div class="look-swatches" style="margin:0;">${activeLook.stops.map((c) => `<span class="look-swatch" style="width:26px;height:16px;background:${c}" title="${c}"></span>`).join("")}</div>
    <span style="font-family:var(--font-mono);font-size:11.5px;color:var(--ink-muted);">
      ΔL* <strong>${activeLook.metrics.dL}</strong> · L_avg <strong>${activeLook.metrics.L_avg}</strong> · C_avg <strong>${activeLook.metrics.C_avg}</strong> · b_avg <strong>${activeLook.metrics.b_avg >= 0 ? "+" : ""}${activeLook.metrics.b_avg}</strong>
    </span>
  `;

  const grid = $("#wall-grid");
  const filtered = state.wall.talents.filter(
    (tl) => state.wall.statusFilter === "all" || tl.status === state.wall.statusFilter
  );

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="panel" style="grid-column:1/-1;text-align:center;padding:42px 24px;">
        <h3 class="panel-title" style="margin-bottom:6px;">${esc(t("wallEmptyTitle"))}</h3>
        <p style="margin:0;color:var(--ink-muted);max-width:620px;margin-inline:auto;">${esc(t("wallEmptySub"))}</p>
      </div>`;
    return;
  }

  const mode = state.wall.frameMode;
  const splitBg = `linear-gradient(135deg, ${activeLook.stops.join(", ")})`;

  grid.innerHTML = filtered
    .map((tl) => {
      const ev = evaluateWallMatch(tl.sampledHex, activeLook.stops, state.atlas.mst_scale);
      const st = WALL_STATUS_META[tl.status] || WALL_STATUS_META.shortlist;
      const stageCls = mode === "split" ? "wall-stage mode-split" : mode === "neutral" ? "wall-stage mode-neutral" : "wall-stage";
      const stageStyle = mode === "split" ? `background:${splitBg};` : "";
      const railHtml =
        mode === "strip"
          ? `<div class="wall-swatch-rail">${activeLook.stops.map((c) => `<span style="background:${c}" title="${c}"></span>`).join("")}</div>`
          : "";

      const lookOpts = state.lineup.length
        ? state.lineup
            .map((lk, idx) => `<option value="${idx}" ${idx === tl.assignedLookIdx ? "selected" : ""}>L${String(idx + 1).padStart(2, "0")} ${esc(lk.name.slice(0, 26))}</option>`)
            .join("")
        : `<option value="0">Studio Swatch</option>`;

      return `
      <div class="wall-card" data-tid="${tl.tid}">
        <div class="${stageCls}" style="${stageStyle}">
          ${railHtml}
          <div class="wall-photo-wrap" data-sample-tid="${tl.tid}" title="${esc(t("wallEyedropHint"))}">
            <img src="${tl.src}" alt="${esc(tl.name)}" />
            <div class="sample-reticle" style="left:${(tl.sampleNx * 100).toFixed(1)}%;top:${(tl.sampleNy * 100).toFixed(1)}%;background:${tl.sampledHex};"></div>
            <span class="eyedrop-hint">${esc(t("wallEyedropHint"))}</span>
          </div>
        </div>
        <div class="wall-card-body">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <span class="status-pill ${st.cls}">${esc(st[l])}</span>
            <button class="btn btn-sm btn-ghost" type="button" data-wall-rm="${tl.tid}">✕</button>
          </div>

          <div class="wall-metrics-row">
            <span class="sample-dot" style="background:${tl.sampledHex}" title="Sampled ${tl.sampledHex} (L*=${ev.sampledLab.L})"></span>
            <div>
              <strong>MST ${ev.nearestMst.level}</strong> <span style="color:var(--ink-muted);">(ΔE00 ${ev.nearestMst.dE00})</span> ·
              |ΔL*| <strong>${ev.deltaL}</strong> · avg ΔE00 <strong>${ev.avgDE}</strong>
            </div>
          </div>

          <div class="spec-row ${ev.fitKey === "low_sep" ? "callout-warn" : ev.deepSafeguard.needed ? "callout-safeguard" : ""}" style="padding:8px 10px;font-size:12px;">
            <strong>${esc(ev.fitLabel[l])}</strong> — ${esc(ev.fitNote[l])}
            ${ev.deepSafeguard.needed ? `<div style="margin-top:4px;color:var(--tier-reviewed);">• ${esc(ev.deepSafeguard[l])}</div>` : ""}
          </div>

          <div class="form-2col">
            <input class="input" style="padding:6px 8px;font-size:12px;" type="text" data-wall-field="name" data-wall-tid="${tl.tid}" value="${esc(tl.name)}" placeholder="Talent Name / Code" />
            <input class="input" style="padding:6px 8px;font-size:12px;" type="text" data-wall-field="agency" data-wall-tid="${tl.tid}" value="${esc(tl.agency)}" placeholder="Agency" />
          </div>

          <div class="form-2col">
            <select class="select" style="padding:6px 8px;font-size:12px;" data-wall-status="${tl.tid}">
              ${Object.entries(WALL_STATUS_META)
                .map(([k, v]) => `<option value="${k}" ${k === tl.status ? "selected" : ""}>${esc(v[l])}</option>`)
                .join("")}
            </select>
            <select class="select" style="padding:6px 8px;font-size:12px;" data-wall-look="${tl.tid}">${lookOpts}</select>
          </div>

          <input class="input" style="padding:6px 8px;font-size:12px;" type="text" data-wall-field="notes" data-wall-tid="${tl.tid}" value="${esc(tl.notes)}" placeholder="Fit / walk / availability note…" />
        </div>
      </div>`;
    })
    .join("");

  // Bind click-on-photo Eyedropper skin sampler (strictly local read-only RGBA read)
  $$("[data-sample-tid]").forEach((wrap) => {
    wrap.addEventListener("click", (e) => {
      const tl = state.wall.talents.find((x) => x.tid === wrap.dataset.sampleTid);
      if (!tl || !tl._rgba) return;
      const rect = wrap.getBoundingClientRect();
      const nx = Math.max(0.02, Math.min(0.98, (e.clientX - rect.left) / rect.width));
      const ny = Math.max(0.02, Math.min(0.98, (e.clientY - rect.top) / rect.height));
      const sampled = samplePatchFromRgba(tl._rgba, tl._bw, tl._bh, nx, ny, 6);
      tl.sampleNx = nx;
      tl.sampleNy = ny;
      tl.sampledHex = sampled.hex;
      renderWall();
      renderBrief();
      showToast(`${t("toastWallSampled")} (${sampled.hex})`);
    });
  });

  $$("[data-wall-status]").forEach((sel) => {
    sel.addEventListener("change", () => {
      const tl = state.wall.talents.find((x) => x.tid === sel.dataset.wallStatus);
      if (!tl) return;
      tl.status = sel.value;
      renderWall();
      renderBrief();
    });
  });

  $$("[data-wall-look]").forEach((sel) => {
    sel.addEventListener("change", () => {
      const tl = state.wall.talents.find((x) => x.tid === sel.dataset.wallLook);
      if (!tl) return;
      tl.assignedLookIdx = Number(sel.value);
      renderBrief();
    });
  });

  $$("[data-wall-field]").forEach((inp) => {
    inp.addEventListener("input", () => {
      const tl = state.wall.talents.find((x) => x.tid === inp.dataset.wallTid);
      if (!tl) return;
      tl[inp.dataset.wallField] = inp.value;
      renderBrief();
    });
  });

  $$("[data-wall-rm]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = state.wall.talents.findIndex((x) => x.tid === btn.dataset.wallRm);
      if (idx >= 0) {
        const rm = state.wall.talents[idx];
        if (!rm.isDemo && rm.src && rm.src.startsWith("blob:")) URL.revokeObjectURL(rm.src);
        state.wall.talents.splice(idx, 1);
        updateNavCounts();
        renderWall();
        renderBrief();
      }
    });
  });
}

function switchWorkspace(ws) {
  state.workspace = ws;
  $$(".workspace").forEach((s) => s.classList.toggle("active", s.id === `ws-${ws}`));
  $$(".nav-tab").forEach((b) => b.classList.toggle("active", b.dataset.ws === ws));
  if (ws === "lineup") renderLineup();
  if (ws === "brief") renderBrief();
  if (ws === "wall") renderWall();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function updateNavCounts() {
  $("#nav-lineup-count").textContent = String(state.lineup.length);
  const wc = $("#nav-wall-count");
  if (wc) wc.textContent = String(state.wall.talents.length);
}

function renderAll() {
  applyThemeAndLang();
  syncStudioInputs();
  renderStudio();
  renderLineup();
  renderBrief();
  renderWall();
  updateNavCounts();
}

function bindEvents() {
  $$(".nav-tab").forEach((btn) => btn.addEventListener("click", () => switchWorkspace(btn.dataset.ws)));
  $("#brand-home").addEventListener("click", (e) => { e.preventDefault(); switchWorkspace("studio"); });

  $("#btn-lang").addEventListener("click", () => {
    state.lang = state.lang === "en" ? "ko" : "en";
    saveLocal();
    renderAll();
  });

  $("#btn-theme").addEventListener("click", () => {
    state.theme = state.theme === "light" ? "dark" : "light";
    saveLocal();
    applyThemeAndLang();
  });

  // Dropzone
  const dz = $("#dropzone");
  const fi = $("#swatch-file-input");
  $("#btn-choose-file").addEventListener("click", () => fi.click());
  fi.addEventListener("change", (e) => handleSwatchImageFile(e.target.files[0]));
  dz.addEventListener("dragover", (e) => { e.preventDefault(); dz.classList.add("dragover"); });
  dz.addEventListener("dragleave", () => dz.classList.remove("dragover"));
  dz.addEventListener("drop", (e) => {
    e.preventDefault();
    dz.classList.remove("dragover");
    handleSwatchImageFile(e.dataTransfer.files[0]);
  });

  $("#seed-select").addEventListener("change", (e) => {
    const arch = state.atlas.archetypes.find((a) => a.id === e.target.value);
    if (!arch) return;
    state.studio.stops = [...arch.stops];
    state.studio.genderKey = arch.gender_presentation || "womenswear";
    state.studio.ageKey = arch.age_band || "core_25_35";
    state.studio.lookName = `${arch.title} (${arch.effect_seed.split("(")[0].trim()})`;
    state.studio.lookNotes = arch.texture_translation;
    state.uploadedThumb = arch.fullbody_img;
    $("#drop-preview").style.display = "none";
    syncStudioInputs();
    renderStudio();
    saveLocal();
  });

  $("#btn-reverse").addEventListener("click", () => {
    state.studio.stops.reverse();
    renderStopEditors();
    renderStudio();
    saveLocal();
  });
  $("#btn-add-stop").addEventListener("click", () => {
    if (state.studio.stops.length >= 5) return;
    state.studio.stops.push("#A69F95");
    renderStopEditors();
    renderStudio();
    saveLocal();
  });
  $("#btn-remove-stop").addEventListener("click", () => {
    if (state.studio.stops.length <= 2) return;
    state.studio.stops.pop();
    renderStopEditors();
    renderStudio();
    saveLocal();
  });

  // Studio controls
  const bindVal = (sel, key) => {
    $(sel).addEventListener("input", (e) => {
      state.studio[key] = e.target.value;
      renderStudio();
      saveLocal();
    });
  };
  bindVal("#sel-fabric", "fabricKey");
  bindVal("#sel-lighting", "lightingKey");
  bindVal("#sel-division", "genderKey");
  bindVal("#sel-age", "ageKey");
  bindVal("#sel-frame", "frameKey");
  bindVal("#sel-mst-strategy", "mstStrategy");
  bindVal("#inp-look-name", "lookName");
  bindVal("#inp-look-notes", "lookNotes");

  $("#btn-add-lineup").addEventListener("click", addCurrentStudioToLineup);

  $("#match-scope-div").addEventListener("click", () => {
    state.matchScope = "division";
    $("#match-scope-div").classList.add("btn-primary");
    $("#match-scope-all").classList.remove("btn-primary");
    renderStudio();
  });
  $("#match-scope-all").addEventListener("click", () => {
    state.matchScope = "all";
    $("#match-scope-all").classList.add("btn-primary");
    $("#match-scope-div").classList.remove("btn-primary");
    renderStudio();
  });

  $("#match-view-portrait").addEventListener("click", () => {
    state.matchView = "portrait";
    $("#match-view-portrait").classList.add("btn-primary");
    $("#match-view-full").classList.remove("btn-primary");
    renderStudio();
  });
  $("#match-view-full").addEventListener("click", () => {
    state.matchView = "fullbody";
    $("#match-view-full").classList.add("btn-primary");
    $("#match-view-portrait").classList.remove("btn-primary");
    renderStudio();
  });

  // Workspace 2 actions
  $("#btn-demo-ss").addEventListener("click", () => loadDemoCapsule("ss"));
  $("#btn-demo-aw").addEventListener("click", () => loadDemoCapsule("aw"));
  $("#btn-clear-lineup").addEventListener("click", () => {
    state.lineup = [];
    saveLocal(); updateNavCounts(); renderLineup(); renderBrief();
    showToast(t("toastCleared"));
  });
  $("#btn-go-brief").addEventListener("click", () => switchWorkspace("brief"));

  // Atlas modal
  const openAtlas = () => { renderAtlasModal(); $("#modal-atlas").classList.add("open"); };
  $("#btn-open-atlas").addEventListener("click", openAtlas);
  $("#btn-atlas-add").addEventListener("click", openAtlas);
  $("#btn-close-atlas").addEventListener("click", () => $("#modal-atlas").classList.remove("open"));
  $("#modal-atlas").addEventListener("click", (e) => { if (e.target.id === "modal-atlas") $("#modal-atlas").classList.remove("open"); });
  $$("#atlas-filters [data-div]").forEach((b) =>
    b.addEventListener("click", () => {
      state.atlasFilter = b.dataset.div;
      $$("#atlas-filters [data-div]").forEach((x) => x.classList.toggle("btn-primary", x === b));
      renderAtlasModal();
    })
  );
  $$("#atlas-mst-filters [data-mst]").forEach((b) =>
    b.addEventListener("click", () => {
      state.atlasMstFilter = b.dataset.mst;
      $$("#atlas-mst-filters [data-mst]").forEach((x) => x.classList.toggle("btn-primary", x === b));
      renderAtlasModal();
    })
  );

  $("#btn-close-comp").addEventListener("click", () => $("#modal-comp").classList.remove("open"));
  $("#modal-comp").addEventListener("click", (e) => { if (e.target.id === "modal-comp") $("#modal-comp").classList.remove("open"); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      $("#modal-atlas").classList.remove("open");
      $("#modal-comp").classList.remove("open");
    }
  });

  // Workspace 3 brief form & exports
  const bindBrief = (sel, key) => {
    $(sel).value = state.briefMeta[key];
    $(sel).addEventListener("input", (e) => {
      state.briefMeta[key] = e.target.value;
      renderBrief();
      saveLocal();
    });
  };
  bindBrief("#brief-brand", "brand");
  bindBrief("#brief-season", "season");
  bindBrief("#brief-format", "format");
  bindBrief("#brief-dates", "dates");
  bindBrief("#brief-usage", "usage");
  bindBrief("#brief-contact", "contact");
  bindBrief("#brief-summary", "summary");

  $("#btn-print-pdf").addEventListener("click", () => window.print());

  $("#btn-copy-email").addEventListener("click", async () => {
    const text = buildAgencyEmail();
    try {
      await navigator.clipboard.writeText(text);
      showToast(t("toastCopied"));
    } catch (_) {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
      showToast(t("toastCopied"));
    }
  });

  $("#btn-download-md").addEventListener("click", () => {
    const md = buildBriefMarkdown();
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    const slug = (state.briefMeta.brand || "casting-brief").toLowerCase().replace(/[^a-z0-9]+/g, "-");
    a.download = `${slug}-casting-brief.md`;
    a.click();
    URL.revokeObjectURL(a.href);
  });

  $("#btn-export-json").addEventListener("click", () => {
    // Privacy guardrail: export text-only option holds metadata; NEVER serialize real model polaroids into JSON.
    const payload = {
      schema: "chroma-casting-atelier-project-v2",
      exported_at: new Date().toISOString(),
      briefMeta: state.briefMeta,
      lineup: state.lineup.map(({ spec, ...rest }) => rest),
      optionHoldsMetadata: state.wall.talents
        .filter((x) => x.status !== "pass")
        .map(({ name, agency, status, assignedLookIdx, sampledHex, notes, isDemo }) => ({
          name,
          agency,
          status,
          assignedLookIdx,
          sampledHex,
          notes,
          isDemo
        }))
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "casting-atelier-project.json";
    a.click();
    URL.revokeObjectURL(a.href);
  });

  // Workspace 04: Casting Wall events
  const wdz = $("#wall-dropzone");
  const wfi = $("#wall-file-input");
  $("#btn-wall-choose").addEventListener("click", () => wfi.click());
  wfi.addEventListener("change", (e) => {
    handleWallFiles(e.target.files);
    wfi.value = "";
  });
  wdz.addEventListener("dragover", (e) => { e.preventDefault(); wdz.classList.add("dragover"); });
  wdz.addEventListener("dragleave", () => wdz.classList.remove("dragover"));
  wdz.addEventListener("drop", (e) => {
    e.preventDefault();
    wdz.classList.remove("dragover");
    handleWallFiles(e.dataTransfer.files);
  });
  $("#wall-look-select").addEventListener("change", (e) => {
    state.wall.activeLookIdx = Number(e.target.value);
    renderWall();
  });
  $("#wall-frame-mode").addEventListener("change", (e) => {
    state.wall.frameMode = e.target.value;
    renderWall();
  });
  $("#btn-wall-demo").addEventListener("click", loadWallDemoPlates);
  $("#btn-wall-clear").addEventListener("click", () => {
    state.wall.talents.forEach((tl) => {
      if (!tl.isDemo && tl.src && tl.src.startsWith("blob:")) URL.revokeObjectURL(tl.src);
    });
    state.wall.talents = [];
    updateNavCounts();
    renderWall();
    renderBrief();
    showToast(t("toastWallCleared"));
  });
  $("#btn-wall-to-brief").addEventListener("click", () => switchWorkspace("brief"));
  $$("#wall-status-filters [data-wstatus]").forEach((b) =>
    b.addEventListener("click", () => {
      state.wall.statusFilter = b.dataset.wstatus;
      $$("#wall-status-filters [data-wstatus]").forEach((x) => x.classList.toggle("btn-primary", x === b));
      renderWall();
    })
  );

  const imp = $("#import-json-input");
  $("#btn-import-json").addEventListener("click", () => imp.click());
  imp.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (!Array.isArray(parsed.lineup)) throw new Error("Missing lineup");
        if (parsed.briefMeta) state.briefMeta = { ...state.briefMeta, ...parsed.briefMeta };
        state.lineup = parsed.lineup.map((lk) => {
          const spec = computeCastingSpec({
            stops: lk.stops,
            fabricKey: lk.fabricKey,
            lightingKey: lk.lightingKey,
            genderKey: lk.genderKey,
            ageKey: lk.ageKey,
            frameKey: lk.frameKey,
            mstScale: state.atlas.mst_scale,
            archetypes: state.atlas.archetypes
          });
          return { ...lk, metrics: spec.measured, spec };
        });
        ["brand", "season", "format", "dates", "usage", "contact", "summary"].forEach((k) => {
          const el = $(`#brief-${k}`);
          if (el) el.value = state.briefMeta[k];
        });
        saveLocal(); renderAll();
        showToast(t("toastImported"));
      } catch (_) {
        showToast(t("toastInvalidJson"));
      }
    };
    reader.readAsText(file);
  });
}

async function init() {
  const res = await fetch("data/atlas.json");
  state.atlas = await res.json();
  const hadSaved = loadLocal();
  bindEvents();
  if (!hadSaved || state.lineup.length === 0) {
    loadDemoCapsule("ss");
  } else {
    // Re-hydrate computed spec objects on loaded lineup items
    state.lineup = state.lineup.map((lk) => {
      const spec = computeCastingSpec({
        stops: lk.stops,
        fabricKey: lk.fabricKey,
        lightingKey: lk.lightingKey,
        genderKey: lk.genderKey,
        ageKey: lk.ageKey,
        frameKey: lk.frameKey,
        mstScale: state.atlas.mst_scale,
        archetypes: state.atlas.archetypes
      });
      return { ...lk, metrics: spec.measured, spec };
    });
    renderAll();
  }
}

init();
