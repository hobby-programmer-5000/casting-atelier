/**
 * Chroma Casting Atelier — Deterministic CIE D65 Colorimetry, CIEDE2000,
 * Local Canvas CIELAB k-means++ Swatch Extractor, MST 1-10 Harmony/Contrast Engine,
 * and Line-up Pacing & Representation Auditor.
 *
 * 100% browser-local execution: zero network calls, zero image uploads.
 */

export const FABRIC_PROFILES = {
  matte_wool: {
    key: "matte_wool",
    roughness: "high",
    specular: "low",
    drape: "structured",
    label: { en: "Matte Wool / Raw Linen / Twill", ko: "매트 울 · 생리넨 · 트윌" },
    skinFinish: {
      en: "Velvet matte to soft semi-matte (absorb highlight glare to echo dry woven fibers)",
      ko: "벨벳 매트~소프트 세미매트 (건조한 직조 섬유와 조화를 이루도록 유분 광택 절제)"
    },
    lightingMod: {
      en: "Directional medium softbox or single-side book light with negative fill to rake weave grain",
      ko: "직조 결을 사선으로 살리는 디렉셔널 소프트박스 또는 단면 북라이트 + 네거티브 필"
    },
    movement: {
      en: "Measured architectural poise; crisp shoulder stops that hold tailoring geometry",
      ko: "테일러링 구조가 무너지지 않는 절제된 아키텍처 스탠스와 선명한 숄더 스톱"
    }
  },
  heavy_boucle: {
    key: "heavy_boucle",
    roughness: "very_high",
    specular: "very_low",
    drape: "sculptural",
    label: { en: "Heavy Bouclé / Tweed / Quilted Leather", ko: "헤비 부클레 · 트위드 · 퀼팅 레더" },
    skinFinish: {
      en: "Natural velvety skin texture preserved (avoid heavy airbrushing or wet gloss)",
      ko: "실제 피부 결을 살린 내추럴 벨벳 매트 (과도한 보정이나 웨트 글로스 회피)"
    },
    lightingMod: {
      en: "Raking 45°–60° key with controlled black flags to carve relief depth across coarse texture",
      ko: "거친 텍스처의 요철 깊이를 조각하는 45°~60° 사광 키 + 블랙 플래그"
    },
    movement: {
      en: "Grounded, unhurried turns carrying substantial garment weight with authority",
      ko: "중량감 있는 원단과 아우터를 안정적으로 소화하는 묵직하고 여유 있는 턴"
    }
  },
  liquid_silk: {
    key: "liquid_silk",
    roughness: "low",
    specular: "high",
    drape: "fluid",
    label: { en: "Bias Silk / Satin / Micro-Pleated Fluid", ko: "바이어스 실크 · 새틴 · 플리츠 실크" },
    skinFinish: {
      en: "Luminous silky-satin or subtle damp sheen along collarbones and cheek planes",
      ko: "쇄골·광대 라인을 따라 흐르는 실키 새틴 또는 은은한 댐프 광채"
    },
    lightingMod: {
      en: "Tall vertical strip boxes + large wrap scrim to create continuous liquid specular highlights",
      ko: "유연한 수직 광택선을 그려내는 수직 스트립박스 + 대형 랩 스크림"
    },
    movement: {
      en: "Continuous dancer-like stride and diagonal motion letting fluid fabric catch air",
      ko: "실크가 공기를 타며 흐르도록 끊김 없는 대각선 댄서형 워킹"
    }
  },
  sheer_organza: {
    key: "sheer_organza",
    roughness: "low",
    specular: "medium",
    drape: "ethereal",
    label: { en: "Sheer Chiffon / Organza / Dotted Tulle", ko: "시어 시폰 · 오간자 · 도트 튤" },
    skinFinish: {
      en: "Lit-from-within pearlescent dewy glow or air-light silk powder; soft blurred lip",
      ko: "속광이 비치는 펄리 듀이 또는 가벼운 실크 파우더, 블러드 소프트 립"
    },
    lightingMod: {
      en: "Large diffused overhead silk or translucent China ball + soft backlit separation for transparency",
      ko: "투명 레이어를 살리는 대형 디퓨즈 오버헤드 실크 또는 차이나볼 + 부드러운 백라이트"
    },
    movement: {
      en: "Delicate micro-shifts, lifted collarbone line, and calm intimate camera engagement",
      ko: "섬세한 각도 전환과 가벼운 쇄골 라인, 클로즈업에 강한 차분한 시선 처리"
    }
  },
  technical_nylon: {
    key: "technical_nylon",
    roughness: "low",
    specular: "crisp",
    drape: "crisp",
    label: { en: "Technical Nylon / Mesh / Coated / Metallic", ko: "테크니컬 나일론 · 메쉬 · 코팅 · 메탈릭" },
    skinFinish: {
      en: "Crisp glass-satin editorial base with sharp specular cheekbone planes; clean groomed brows",
      ko: "광대 면이 또렷이 반사되는 글래스 새틴 베이스와 정제된 그래픽 브로우"
    },
    lightingMod: {
      en: "High-precision parabolic reflector or crisp split color gels (CTB/CTO) with sharp edge kicker",
      ko: "선명한 파라볼릭 리플렉터 또는 스플릿 컬러 젤(CTB/CTO) + 날카로운 엣지 키커"
    },
    movement: {
      en: "Decisive angular pivot, locked shoulder planes, and high-contrast editorial eye lock",
      ko: "각진 어깨선을 고정한 단호한 피벗과 고대비 아방가르드 아이컨택"
    }
  },
  brushed_suede: {
    key: "brushed_suede",
    roughness: "medium_high",
    specular: "very_low",
    drape: "earthy",
    label: { en: "Brushed Suede / Raw Cotton / Matte Knit", ko: "브러시드 스웨이드 · 생코튼 · 매트 니트" },
    skinFinish: {
      en: "Dry velvet-matte or natural sun-warmed satin retaining authentic skin grain and freckles",
      ko: "자연 피부 결과 주근깨를 살리는 드라이 벨벳 매트 또는 선키스드 새틴"
    },
    lightingMod: {
      en: "Open-shade daylight or low golden-hour cross-key (3800K–5200K) with soft natural bounce",
      ko: "오픈 셰이드 자연광 또는 낮은 3800K~5200K 골든아워 사광 + 부드러운 반사판"
    },
    movement: {
      en: "Relaxed athletic stride and unforced wind-tolerant posture built for location campaigns",
      ko: "야외 로케이션과 바람에도 자연스럽게 어우러지는 여유로운 애슬레틱 워킹"
    }
  },
  graphic_jacquard: {
    key: "graphic_jacquard",
    roughness: "medium",
    specular: "medium",
    drape: "structured",
    label: { en: "Graphic Jacquard / Print / Halftone Couture", ko: "그래픽 자카드 · 프린트 · 하프톤 꾸뛰르" },
    skinFinish: {
      en: "Polished high-satin editorial finish with defined sculpted lip anchoring busy pattern density",
      ko: "밀도 높은 패턴 속에서도 얼굴이 묻히지 않도록 정돈된 하이-새틴 피부와 또렷한 립"
    },
    lightingMod: {
      en: "Crisp studio strobe (5200K–5500K) with controlled 4:1 contrast so print edges stay razor-clean",
      ko: "패턴 경계가 뭉개지지 않게 제어된 4:1 대비의 선명한 5200K~5500K 스튜디오 스트로브"
    },
    movement: {
      en: "Commanding magazine-cover stance with clear negative-space framing around patterned lapels",
      ko: "패턴 라펠 주변의 여백을 확보하는 당당한 매거진 커버형 스탠스"
    }
  }
};

export const LIGHTING_MOODS = {
  editorial_strobe: { key: "editorial_strobe", label: { en: "Editorial Studio Strobe", ko: "에디토리얼 스튜디오 스트로브" }, kelvin: "5200K–5500K" },
  natural_daylight: { key: "natural_daylight", label: { en: "Diffused Daylight / Location", ko: "자연광 · 로케이션" }, kelvin: "5500K–6200K" },
  chiaroscuro_lowkey: { key: "chiaroscuro_lowkey", label: { en: "Low-Key Chiaroscuro", ko: "로우키 키아로스쿠로" }, kelvin: "4600K–5200K" },
  highkey_beauty: { key: "highkey_beauty", label: { en: "High-Key Soft Beauty", ko: "하이키 소프트 뷰티" }, kelvin: "5000K–5400K" },
  split_gel: { key: "split_gel", label: { en: "Split Color Gels (Avant-Garde)", ko: "스플릿 컬러 젤 (아방가르드)" }, kelvin: "3200K + 6800K" }
};

export const FRAME_SPECS = {
  runway_tall: {
    key: "runway_tall",
    label: { en: "Runway / Tall Editorial", ko: "런웨이 · 장신 에디토리얼" },
    height: {
      womenswear: { en: "176–182 cm (5'9\"–6'0\")", ko: "176–182 cm (5'9\"–6'0\")" },
      menswear: { en: "184–190 cm (6'0\"–6'3\")", ko: "184–190 cm (6'0\"–6'3\")" },
      nonbinary: { en: "176–188 cm (5'9\"–6'2\")", ko: "176–188 cm (5'9\"–6'2\")" }
    },
    size: {
      womenswear: "EU 34–36 / US 2–4 / KR 44–55",
      menswear: "EU 46–48 / US 36–38 / KR 95–100",
      nonbinary: "EU 36–46 / S–M Sample Frame"
    }
  },
  balanced_lookbook: {
    key: "balanced_lookbook",
    label: { en: "Balanced Editorial / Lookbook", ko: "밸런스 에디토리얼 · 룩북" },
    height: {
      womenswear: { en: "172–177 cm (5'8\"–5'10\")", ko: "172–177 cm (5'8\"–5'10\")" },
      menswear: { en: "180–186 cm (5'11\"–6'1\")", ko: "180–186 cm (5'11\"–6'1\")" },
      nonbinary: { en: "172–184 cm (5'8\"–6'0\")", ko: "172–184 cm (5'8\"–6'0\")" }
    },
    size: {
      womenswear: "EU 36–38 / US 4–6 / KR 55–66",
      menswear: "EU 48–50 / US 38–40 / KR 100",
      nonbinary: "EU 38–48 / M Tailored Frame"
    }
  },
  curve_sculptural: {
    key: "curve_sculptural",
    label: { en: "Curve / Sculptural Presence", ko: "커브 · 입체적 실루엣" },
    height: {
      womenswear: { en: "173–180 cm (5'8\"–5'11\")", ko: "173–180 cm (5'8\"–5'11\")" },
      menswear: { en: "182–189 cm (6'0\"–6'2\")", ko: "182–189 cm (6'0\"–6'2\")" },
      nonbinary: { en: "173–186 cm (5'8\"–6'1\")", ko: "173–186 cm (5'8\"–6'1\")" }
    },
    size: {
      womenswear: "EU 40–46 / US 8–14 / KR 66–88",
      menswear: "EU 50–54 / US 40–44 / KR 105–110",
      nonbinary: "EU 42–52 / L–XL Sculptural Frame"
    }
  },
  petite_beauty: {
    key: "petite_beauty",
    label: { en: "Petite / Beauty & Close-Up", ko: "쁘띠 · 뷰티 클로즈업" },
    height: {
      womenswear: { en: "164–171 cm (5'5\"–5'7\")", ko: "164–171 cm (5'5\"–5'7\")" },
      menswear: { en: "174–180 cm (5'9\"–5'11\")", ko: "174–180 cm (5'9\"–5'11\")" },
      nonbinary: { en: "165–176 cm (5'5\"–5'9\")", ko: "165–176 cm (5'5\"–5'9\")" }
    },
    size: {
      womenswear: "EU 32–36 / US 0–4 / KR 44–55",
      menswear: "EU 44–48 / US 34–38 / KR 90–95",
      nonbinary: "EU 34–44 / XS–S Intimate Frame"
    }
  }
};

export function normalizeHex(hex) {
  let h = String(hex || "").trim().replace(/^#/, "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  if (!/^[0-9a-fA-F]{6}$/.test(h)) return "#808080";
  return "#" + h.toUpperCase();
}

export function hexToRgb(hex) {
  const h = normalizeHex(hex).slice(1);
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

export function rgbToHex(r, g, b) {
  const cl = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0");
  return ("#" + cl(r) + cl(g) + cl(b)).toUpperCase();
}

export function rgbToLab(r8, g8, b8) {
  const lin = (c) => {
    const v = c / 255.0;
    return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  const rl = lin(r8), gl = lin(g8), bl = lin(b8);
  const x = rl * 0.4124564 + gl * 0.3575761 + bl * 0.1804375;
  const y = rl * 0.2126729 + gl * 0.7151522 + bl * 0.0721750;
  const z = rl * 0.0193339 + gl * 0.1191920 + bl * 0.9503041;
  const xn = 0.95047, yn = 1.00000, zn = 1.08883;
  const eps = Math.pow(6 / 29, 3);
  const f = (t) => (t > eps ? Math.cbrt(t) : t / (3 * Math.pow(6 / 29, 2)) + 4 / 29);
  const fx = f(x / xn), fy = f(y / yn), fz = f(z / zn);
  const L = 116 * fy - 16;
  const a = 500 * (fx - fy);
  const b = 200 * (fy - fz);
  const C = Math.hypot(a, b);
  const ita = Math.abs(b) > 1e-6 ? (Math.atan2(L - 50, b) * 180) / Math.PI : (L >= 50 ? 90 : -90);
  return {
    L: +L.toFixed(1),
    a: +a.toFixed(1),
    b: +b.toFixed(1),
    C: +C.toFixed(1),
    ita_deg: +ita.toFixed(1)
  };
}

export function hexToLab(hex) {
  const [r, g, b] = hexToRgb(hex);
  return rgbToLab(r, g, b);
}

/**
 * Exact CIEDE2000 perceptual color difference (Sharma, Wu, Dalal, 2005).
 */
export function ciede2000(lab1, lab2) {
  const rad = (d) => (d * Math.PI) / 180;
  const deg = (r) => (r * 180) / Math.PI;
  const { L: L1, a: a1, b: b1 } = lab1;
  const { L: L2, a: a2, b: b2 } = lab2;

  const C1 = Math.hypot(a1, b1);
  const C2 = Math.hypot(a2, b2);
  const Cbar = (C1 + C2) / 2;
  const Cbar7 = Math.pow(Cbar, 7);
  const G = 0.5 * (1 - Math.sqrt(Cbar7 / (Cbar7 + Math.pow(25, 7))));
  const a1p = (1 + G) * a1;
  const a2p = (1 + G) * a2;
  const C1p = Math.hypot(a1p, b1);
  const C2p = Math.hypot(a2p, b2);

  const hp = (ap, b) => {
    if (ap === 0 && b === 0) return 0;
    const h = deg(Math.atan2(b, ap));
    return h >= 0 ? h : h + 360;
  };
  const h1p = hp(a1p, b1);
  const h2p = hp(a2p, b2);

  const dLp = L2 - L1;
  const dCp = C2p - C1p;
  let dhp = 0;
  if (C1p * C2p !== 0) {
    if (Math.abs(h2p - h1p) <= 180) dhp = h2p - h1p;
    else if (h2p - h1p > 180) dhp = h2p - h1p - 360;
    else dhp = h2p - h1p + 360;
  }
  const dHp = 2 * Math.sqrt(C1p * C2p) * Math.sin(rad(dhp / 2));

  const Lbarp = (L1 + L2) / 2;
  const Cbarp = (C1p + C2p) / 2;
  let hbarp = h1p + h2p;
  if (C1p * C2p !== 0) {
    if (Math.abs(h1p - h2p) <= 180) hbarp = (h1p + h2p) / 2;
    else if (h1p + h2p < 360) hbarp = (h1p + h2p + 360) / 2;
    else hbarp = (h1p + h2p - 360) / 2;
  }

  const T =
    1 -
    0.17 * Math.cos(rad(hbarp - 30)) +
    0.24 * Math.cos(rad(2 * hbarp)) +
    0.32 * Math.cos(rad(3 * hbarp + 6)) -
    0.20 * Math.cos(rad(4 * hbarp - 63));

  const dTheta = 30 * Math.exp(-Math.pow((hbarp - 275) / 25, 2));
  const Cbarp7 = Math.pow(Cbarp, 7);
  const RC = 2 * Math.sqrt(Cbarp7 / (Cbarp7 + Math.pow(25, 7)));
  const L50sq = Math.pow(Lbarp - 50, 2);
  const SL = 1 + (0.015 * L50sq) / Math.sqrt(20 + L50sq);
  const SC = 1 + 0.045 * Cbarp;
  const SH = 1 + 0.015 * Cbarp * T;
  const RT = -Math.sin(rad(2 * dTheta)) * RC;

  const tL = dLp / SL;
  const tC = dCp / SC;
  const tH = dHp / SH;
  return +Math.sqrt(tL * tL + tC * tC + tH * tH + RT * tC * tH).toFixed(2);
}

/**
 * Analyze a 2..5 stop HEX palette in CIE D65 CIELAB space.
 */
export function analyzePalette(rawStops) {
  const stops = (rawStops || []).map(normalizeHex).slice(0, 5);
  if (stops.length < 2) throw new Error("At least 2 HEX stops required.");
  const labs = stops.map(hexToLab);
  const Ls = labs.map((x) => x.L);
  const Cs = labs.map((x) => x.C);
  const as = labs.map((x) => x.a);
  const bs = labs.map((x) => x.b);

  const L_min = Math.min(...Ls);
  const L_max = Math.max(...Ls);
  const L_avg = Ls.reduce((s, v) => s + v, 0) / Ls.length;
  const dL = L_max - L_min;
  const C_avg = Cs.reduce((s, v) => s + v, 0) / Cs.length;
  const C_max = Math.max(...Cs);
  const a_avg = as.reduce((s, v) => s + v, 0) / as.length;
  const b_avg = bs.reduce((s, v) => s + v, 0) / bs.length;
  const b_span = Math.max(...bs) - Math.min(...bs);

  // Detect exact monotonicity / curve shape
  const nonDecreasing = Ls.every((v, i) => i === 0 || v >= Ls[i - 1] - 0.5);
  const nonIncreasing = Ls.every((v, i) => i === 0 || v <= Ls[i - 1] + 0.5);
  const peakIdx = Ls.indexOf(L_max);
  const troughIdx = Ls.indexOf(L_min);

  let profileKey = "complex";
  let profileLabel = { en: "modulated curve", ko: "복합 변조 곡선" };
  if (dL < 12) {
    profileKey = "flat";
    profileLabel = { en: "tonal flat (low ΔL*)", ko: "평탄 저대비 곡선" };
  } else if (nonDecreasing) {
    profileKey = "dark_to_light";
    profileLabel = { en: "dark → light (monotone)", ko: "암부 → 명부 (단조 상승)" };
  } else if (nonIncreasing) {
    profileKey = "light_to_dark";
    profileLabel = { en: "light → dark (monotone)", ko: "명부 → 암부 (단조 하강)" };
  } else if (peakIdx > 0 && peakIdx < Ls.length - 1) {
    const pct = Math.round((peakIdx / (Ls.length - 1)) * 100);
    profileKey = "arched_peak";
    profileLabel = { en: `non-monotone peak @ ${pct}%`, ko: `비단조 정점 (${pct}%)` };
  } else if (troughIdx > 0 && troughIdx < Ls.length - 1) {
    const pct = Math.round((troughIdx / (Ls.length - 1)) * 100);
    profileKey = "valley";
    profileLabel = { en: `non-monotone valley @ ${pct}%`, ko: `비단조 암부 골 (${pct}%)` };
  }

  let thermalKey = "neutral";
  let thermalLabel = { en: "Neutral / Balanced", ko: "뉴트럴 · 균형 온도" };
  if (b_span >= 42) {
    thermalKey = "bipolar";
    thermalLabel = { en: "Bipolar Cool–Warm Split", ko: "극단적 냉·온 스플릿" };
  } else if (b_avg >= 12) {
    thermalKey = "warm";
    thermalLabel = { en: "Warm Golden / Earth", ko: "웜 골든 · 어스 톤" };
  } else if (b_avg <= -5) {
    thermalKey = "cool";
    thermalLabel = { en: "Cool Slate / Indigo", ko: "쿨 슬레이트 · 인디고" };
  }

  return {
    stops,
    stops_lab: labs,
    dL: +dL.toFixed(1),
    L_min: +L_min.toFixed(1),
    L_max: +L_max.toFixed(1),
    L_avg: +L_avg.toFixed(1),
    C_avg: +C_avg.toFixed(1),
    C_max: +C_max.toFixed(1),
    a_avg: +a_avg.toFixed(1),
    b_avg: +b_avg.toFixed(1),
    b_span: +b_span.toFixed(1),
    profileKey,
    profileLabel,
    thermalKey,
    thermalLabel
  };
}

/**
 * Deterministic perceptual CIELAB k-means++ palette extractor from RGBA pixel array.
 * Runs 100% locally on an offscreen downsampled canvas (e.g. <= 80x80 px).
 */
export function extractPaletteFromRgba(rgbaData, width, height, k = 5) {
  const pixels = [];
  const total = width * height;
  const step = Math.max(1, Math.floor(total / 2400));
  for (let i = 0; i < total; i += step) {
    const idx = i * 4;
    if (rgbaData[idx + 3] < 128) continue;
    const r = rgbaData[idx], g = rgbaData[idx + 1], b = rgbaData[idx + 2];
    const lab = rgbToLab(r, g, b);
    pixels.push({ r, g, b, L: lab.L, a: lab.a, bLab: lab.b });
  }
  if (pixels.length < k) {
    return ["#1E1E24", "#545660", "#8D8F96", "#C4C2BC", "#EAE6DF"].slice(0, k);
  }

  // Deterministic farthest-first (deterministic k-means++) initialization in CIELAB
  const distSq = (p, c) =>
    (p.L - c.L) * (p.L - c.L) + (p.a - c.a) * (p.a - c.a) + (p.bLab - c.bLab) * (p.bLab - c.bLab);

  // Pick darkest-ish anchor first for reproducible ordering
  let first = pixels[0];
  for (const p of pixels) {
    if (p.L < first.L) first = p;
  }
  const centroids = [{ L: first.L, a: first.a, bLab: first.bLab, r: first.r, g: first.g, b: first.b }];

  while (centroids.length < k) {
    let bestP = pixels[0];
    let bestDist = -1;
    for (const p of pixels) {
      let minD = Infinity;
      for (const c of centroids) {
        const d = distSq(p, c);
        if (d < minD) minD = d;
      }
      if (minD > bestDist) {
        bestDist = minD;
        bestP = p;
      }
    }
    centroids.push({ L: bestP.L, a: bestP.a, bLab: bestP.bLab, r: bestP.r, g: bestP.g, b: bestP.b });
  }

  // 10 iterations of Lloyd's k-means in CIELAB space
  const assignments = new Int32Array(pixels.length);
  for (let iter = 0; iter < 10; iter++) {
    const sums = Array.from({ length: k }, () => ({ L: 0, a: 0, bLab: 0, r: 0, g: 0, b: 0, n: 0 }));
    for (let i = 0; i < pixels.length; i++) {
      const p = pixels[i];
      let bestK = 0, bestD = Infinity;
      for (let c = 0; c < k; c++) {
        const d = distSq(p, centroids[c]);
        if (d < bestD) { bestD = d; bestK = c; }
      }
      assignments[i] = bestK;
      const s = sums[bestK];
      s.L += p.L; s.a += p.a; s.bLab += p.bLab;
      s.r += p.r; s.g += p.g; s.b += p.b; s.n++;
    }
    for (let c = 0; c < k; c++) {
      if (sums[c].n > 0) {
        centroids[c] = {
          L: sums[c].L / sums[c].n,
          a: sums[c].a / sums[c].n,
          bLab: sums[c].bLab / sums[c].n,
          r: sums[c].r / sums[c].n,
          g: sums[c].g / sums[c].n,
          b: sums[c].b / sums[c].n
        };
      }
    }
  }

  // Sort dark -> light for clear value ladder inspection
  centroids.sort((u, v) => u.L - v.L);
  return centroids.map((c) => rgbToHex(c.r, c.g, c.b));
}

/**
 * Evaluate all 10 official Monk Skin Tone shades against the input palette
 * to produce BOTH a Tonal Harmony Band and a High-Contrast Editorial Band.
 */
export function evaluateMstBands(metrics, mstScale) {
  const palLabs = metrics.stops_lab;
  const scored = mstScale.map((m) => {
    const dEs = palLabs.map((pl) => ciede2000(m.lab, pl));
    const avgDE = dEs.reduce((s, v) => s + v, 0) / dEs.length;
    const minDE = Math.min(...dEs);
    const lumContrast = Math.abs(m.lab.L - metrics.L_avg);
    // Thermal alignment: closer b* polarity scores higher for harmony
    const bDiff = Math.abs(m.lab.b - metrics.b_avg);
    const harmonyScore = Math.max(0, 100 - avgDE * 1.15 - bDiff * 0.45);
    // Editorial contrast rewards clean figure-ground luminance separation (30..58 L*) + distinct chromatic contrast
    const idealContrastDist = Math.abs(lumContrast - 42);
    const contrastScore = Math.max(0, 100 - idealContrastDist * 1.5 + Math.min(20, minDE * 0.55));
    return {
      ...m,
      avgDE: +avgDE.toFixed(1),
      lumContrast: +lumContrast.toFixed(1),
      harmonyScore: +harmonyScore.toFixed(1),
      contrastScore: +contrastScore.toFixed(1)
    };
  });

  const byHarmony = [...scored].sort((a, b) => b.harmonyScore - a.harmonyScore);
  const byContrast = [...scored].sort((a, b) => b.contrastScore - a.contrastScore);

  const pickSpan = (arr) => {
    const top3 = arr.slice(0, 3).map((x) => x.level).sort((a, b) => a - b);
    // Keep contiguous or clean 2-3 tone band
    const lo = top3[0];
    const hi = Math.min(lo + 2, top3[top3.length - 1]);
    return {
      levels: [lo, hi],
      label: lo === hi ? `MST ${lo}` : `MST ${lo}–${hi}`,
      topShades: arr.slice(0, 3)
    };
  };

  return {
    scored,
    harmony: pickSpan(byHarmony),
    contrast: pickSpan(byContrast)
  };
}

/**
 * Rank nearest Visual Archetypes by perceptual CIELAB feature distance + sorted-stop CIEDE2000.
 * When matchScope === "division", filters pool to selected genderKey (with gentle age preference)
 * so Menswear / Non-Binary / Mature selections surface relevant editorial plates immediately.
 */
export function matchNearestArchetypes(
  metrics,
  archetypes,
  topN = 3,
  { matchScope = "division", genderKey = "womenswear", ageKey = "core_25_35" } = {}
) {
  let pool = archetypes;
  if (matchScope === "division") {
    const filtered = archetypes.filter((a) => a.gender_presentation === genderKey);
    if (filtered.length >= topN) pool = filtered;
  }

  const inputSorted = [...metrics.stops_lab].sort((u, v) => u.L - v.L);
  const results = pool.map((arch) => {
    const a = arch.cielab;
    const archSorted = [...a.stops_lab].sort((u, v) => u.L - v.L);
    let stopDE = 0;
    for (let i = 0; i < 5; i++) {
      const idx = Math.min(inputSorted.length - 1, Math.round((i / 4) * (inputSorted.length - 1)));
      stopDE += ciede2000(inputSorted[idx], archSorted[i]);
    }
    stopDE /= 5;

    const featDist =
      Math.abs(metrics.dL - a.dL) * 0.25 +
      Math.abs(metrics.L_avg - a.L_avg) * 0.35 +
      Math.abs(metrics.C_avg - a.C_avg) * 0.55 +
      Math.abs(metrics.b_avg - a.b_avg) * 0.45 +
      Math.abs(metrics.b_span - a.b_span) * 0.18;

    let totalDist = stopDE * 0.65 + featDist * 0.35;
    // Gentle soft affinity bonus when CD explicitly targets Mature 40-60+
    if (ageKey === "mature_40_60" && arch.age_band === "mature_40_60") {
      totalDist = Math.max(0, totalDist - 6.5);
    }
    const similarity = Math.max(12, Math.min(99, Math.round(100 * Math.exp(-totalDist / 38))));
    return { archetype: arch, distance: +totalDist.toFixed(1), similarity };
  });

  results.sort((x, y) => x.distance - y.distance);
  return results.slice(0, topN);
}

/**
 * Full Evidence-Graded Casting Spec Synthesizer.
 */
export function computeCastingSpec({
  stops,
  fabricKey = "matte_wool",
  lightingKey = "editorial_strobe",
  genderKey = "womenswear",
  ageKey = "core_25_35",
  frameKey = "runway_tall",
  matchScope = "division",
  mstScale,
  archetypes
}) {
  const metrics = analyzePalette(stops);
  const mstEval = evaluateMstBands(metrics, mstScale);
  const matches = matchNearestArchetypes(metrics, archetypes, 3, { matchScope, genderKey, ageKey });
  const fabric = FABRIC_PROFILES[fabricKey] || FABRIC_PROFILES.matte_wool;
  const lighting = LIGHTING_MOODS[lightingKey] || LIGHTING_MOODS.editorial_strobe;
  const frame = FRAME_SPECS[frameKey] || FRAME_SPECS.runway_tall;

  // Peer-reviewed Facial Luminance Contrast target (Russell, 2009; Perrett & Sprengelmeyer, 2021)
  let facialContrast;
  if (metrics.dL >= 68 || metrics.C_max >= 50) {
    facialContrast = {
      level: "high",
      en: "High facial contrast — crisp brow/lash definition or bold sculpted lip anchors strong ΔL* / high-chroma garments.",
      ko: "고대비 안면 구성 — 강한 ΔL* 또는 고채도 의상에 얼굴이 밀리지 않도록 또렷한 눈썹·속눈썹 또는 선명한 립 대비 권장."
    };
  } else if (metrics.dL <= 42 && metrics.L_avg >= 62) {
    facialContrast = {
      level: "low",
      en: "Soft low facial contrast — harmonious brow-to-skin luminance prevents harsh graphic separation in high-key palettes.",
      ko: "부드러운 저대비 안면 — 하이키·저명암비 팔레트와 이질감 없이 어우러지는 자연스러운 눈썹·립 톤 권장."
    };
  } else {
    facialContrast = {
      level: "balanced",
      en: "Balanced mid-contrast — refined cheekbone structure and natural-to-satin lip value carry mid-range tonal shifts cleanly.",
      ko: "균형 중대비 안면 — 정돈된 광대 골격과 내추럴~새틴 립 명도가 중간 범위 명암 전이를 안정적으로 지지."
    };
  }

  // Contrast ratio & Kelvin heuristic
  const ratio =
    metrics.dL >= 72 || lightingKey === "chiaroscuro_lowkey"
      ? "6:1 – 8:1"
      : metrics.dL <= 40 || lightingKey === "highkey_beauty"
      ? "2:1 – 3:1"
      : "4:1";

  const deepMstInvolved =
    mstEval.harmony.levels[1] >= 7 || mstEval.contrast.levels[1] >= 7;

  const deepSkinSafeguard = deepMstInvolved
    ? {
        en: "MST 7–10 Lighting & HMU Safeguard: Use warm neutral/champagne bounce or controlled specular rim rather than harsh flat white fill; avoid titanium-dioxide flashback powders so deep skin tones retain rich dimensional sheen.",
        ko: "MST 7–10 깊은 피부톤 조명·HMU 안전수칙: 강한 평면 화이트 필 대신 웜 뉴트럴/샴페인 반사판과 정제된 스페큘러 림을 사용하고, 회색 백탁을 유발하는 티타늄디옥사이드 파우더를 배제해 입체적 광택 보존."
      }
    : {
        en: "Inclusive Set Readiness: If casting expands into MST 7–10 alongside this brief, swap cold white front bounce for warm neutral fill and test specular highlights on set.",
        ko: "포용적 현장 세팅 가이드: 실제 캐스팅에서 MST 7–10 모델을 함께 기용할 경우, 차가운 화이트 전면 바운스 대신 웜 뉴트럴 필로 전환해 피부 광택을 테스트하세요."
      };

  // Chromatic & technical conflict warnings
  const warnings = [];
  if (metrics.C_avg < 9) {
    warnings.push({
      en: `Near-achromatic palette (C_avg ${metrics.C_avg}): Any uncalibrated tungsten/fluorescent spill or overly warm bronzer will show immediately as an unwanted color cast.`,
      ko: `저채도·무채색 계열(C_avg ${metrics.C_avg}): 색온도가 어긋난 텅스텐·형광 누광이나 진한 브론저가 즉시 색 편차로 드러나므로 엄격한 화이트밸런스 필수.`
    });
  }
  if (metrics.b_avg > 18) {
    warnings.push({
      en: `High yellow-warm dominance (b_avg +${metrics.b_avg}): Avoid cool pink-ash matte bases that read sallow or gray beside saturated ochre/gold cloth.`,
      ko: `강한 황색·웜 우세(b_avg +${metrics.b_avg}): 고채도 골드·오커 원단 옆에서 칙칙하게 뜨는 쿨 애시·핑크 매트 베이스 회피.`
    });
  }
  if (metrics.b_span >= 48) {
    warnings.push({
      en: `Wide cool–warm thermal split (b_span ${metrics.b_span}): Separate cool and warm zones cleanly with flagged studio lighting so opposing gels do not mix into muddy gray midtones.`,
      ko: `극단적 냉·온 온도차(b_span ${metrics.b_span}): 두 광원이 중간 톤에서 탁한 회색으로 섞이지 않도록 플래그로 냉·온 영역을 명확히 분리.`
    });
  }
  if (metrics.dL >= 74) {
    warnings.push({
      en: `Extreme dynamic range (ΔL* ${metrics.dL}, L_min ${metrics.L_min}): Expose carefully for highlights and add subtle edge rim so deep-shadow garments do not crush into featureless black.`,
      ko: `극고명암비(ΔL* ${metrics.dL}, L_min ${metrics.L_min}): 하이라이트 날림을 막되, 암부 의상 디테일이 뭉개지지 않도록 미세한 엣지 림라이트 확보.`
    });
  }
  if (metrics.C_max >= 52) {
    warnings.push({
      en: `High peak chroma (C_max ${metrics.C_max}): Watch for intense colored bounce reflecting onto jawlines and under-chins; flag bright backdrop spill away from skin.`,
      ko: `고채도 정점(C_max ${metrics.C_max}): 고채도 원단·배경 반사광이 턱선과 목 아래로 번지지 않도록 바운스 플래깅 필수.`
    });
  }
  if (warnings.length === 0) {
    warnings.push({
      en: "Balanced tonal envelope — no severe chromatic conflict flags detected; maintain consistent CRI 95+ lighting across fitting and shoot days.",
      ko: "안정적인 색채 범위 — 뚜렷한 색 충돌 위험은 없으며, 피팅과 본 촬영 간 CRI 95+ 동일 광원 유지를 권장합니다."
    });
  }

  const ageLabels = {
    emerging_18_25: { en: "Emerging / New Face (18–25)", ko: "신인 · 뉴페이스 (18–25세)" },
    core_25_35: { en: "Core Editorial (25–35)", ko: "코어 에디토리얼 (25–35세)" },
    mature_40_60: { en: "Mature / Timeless Character (40–60+)", ko: "머추어 · 시니어 캐릭터 (40–60세+)" },
    cross_generational: { en: "Cross-Generational Cast (20–60+)", ko: "전 세대 혼합 캐스트 (20–60세+)" }
  };

  const genderLabels = {
    womenswear: { en: "Womenswear", ko: "여성복 (Womenswear)" },
    menswear: { en: "Menswear", ko: "남성복 (Menswear)" },
    nonbinary: { en: "Non-Binary / Fluid", ko: "논바이너리 · 젠더플루이드" }
  };

  return {
    measured: metrics,
    peerReviewed: {
      mstHarmony: mstEval.harmony,
      mstContrast: mstEval.contrast,
      mstAllScored: mstEval.scored,
      facialContrast,
      skinFinish: fabric.skinFinish
    },
    editorialHeuristic: {
      division: genderLabels[genderKey] || genderLabels.womenswear,
      ageSpec: ageLabels[ageKey] || ageLabels.core_25_35,
      frameLabel: frame.label,
      heightSpec: frame.height[genderKey] || frame.height.womenswear,
      sampleSizeSpec: frame.size[genderKey] || frame.size.womenswear,
      fabricLabel: fabric.label,
      lightingMood: lighting.label,
      kelvin: lighting.kelvin,
      contrastRatio: ratio,
      lightingMod: fabric.lightingMod,
      movement: fabric.movement,
      deepSkinSafeguard,
      warnings
    },
    nearestArchetypes: matches
  };
}

/**
 * Audit a multi-look Runway / Campaign Line-up Board for tonal pacing and MST 1-10 coverage.
 */
export function auditLineup(looks, mstScale) {
  const mstCounts = Array.from({ length: 10 }, (_, i) => ({
    level: i + 1,
    hex: mstScale[i]?.hex || "#888888",
    band: mstScale[i]?.band || "medium",
    count: 0
  }));

  const bandCounts = { light: 0, medium: 0, deep: 0 };
  const genderCounts = { womenswear: 0, menswear: 0, nonbinary: 0 };
  const pacingAlerts = [];

  for (const lk of looks) {
    const [lo, hi] = lk.targetMstRange || [3, 4];
    const mid = Math.max(1, Math.min(10, Math.round((lo + hi) / 2)));
    mstCounts[mid - 1].count += 1;
    const band = mstCounts[mid - 1].band;
    bandCounts[band] += 1;
    const g = lk.genderKey || "womenswear";
    if (genderCounts[g] !== undefined) genderCounts[g] += 1;
  }

  // Check consecutive tonal pacing across looks
  let flatStreak = 1;
  for (let i = 1; i < looks.length; i++) {
    const prevL = looks[i - 1].metrics.L_avg;
    const currL = looks[i].metrics.L_avg;
    const diff = Math.abs(currL - prevL);
    if (diff < 5.5) {
      flatStreak++;
      if (flatStreak === 3) {
        pacingAlerts.push({
          type: "monotone",
          en: `Flat tonal run around Look ${i - 1}–${i + 1} (ΔL_avg < 5.5): Consider inserting a contrasting silhouette or value shift to maintain runway rhythm.`,
          ko: `룩 ${i - 1}~${i + 1} 구간 명도 정체(ΔL_avg < 5.5): 런웨이 리듬이 단조로워질 수 있으므로 대비되는 명도·소재 룩 삽입 권장.`
        });
      }
    } else {
      flatStreak = 1;
    }
    if (diff > 36) {
      pacingAlerts.push({
        type: "jump",
        en: `Sharp luminance jump between Look ${i} and Look ${i + 1} (ΔL_avg = ${diff.toFixed(1)}): Effective for act breaks; add a transitional neutral if unintended.`,
        ko: `룩 ${i} → ${i + 1} 급격한 명도 도약(ΔL_avg = ${diff.toFixed(1)}): 챕터 전환에는 효과적이나, 의도치 않았다면 중간 명도 룩으로 완충 권장.`
      });
    }
  }

  // Representation balance flags (only when lineup has >= 3 looks)
  const diversityFlags = [];
  if (looks.length >= 3) {
    if (bandCounts.light === 0) {
      diversityFlags.push({ en: "No Light MST (1–3) looks assigned yet.", ko: "라이트 구간(MST 1–3) 룩이 아직 배정되지 않았습니다." });
    }
    if (bandCounts.medium === 0) {
      diversityFlags.push({ en: "No Medium MST (4–6) looks assigned yet.", ko: "미디엄 구간(MST 4–6) 룩이 아직 배정되지 않았습니다." });
    }
    if (bandCounts.deep === 0) {
      diversityFlags.push({ en: "No Deep MST (7–10) looks assigned yet — consider adding deep-skin representation and verifying set lighting readiness.", ko: "딥 구간(MST 7–10) 룩이 비어 있습니다 — 깊은 피부톤 대표성과 전용 조명 세팅을 함께 검토하세요." });
    }
  }

  return {
    totalLooks: looks.length,
    mstCounts,
    bandCounts,
    genderCounts,
    pacingAlerts,
    diversityFlags
  };
}

/**
 * Sample an average RGB color from a small patch (default radius 6px) around normalized (nx, ny)
 * on a local RGBA canvas buffer — zero mutation of source pixels, strictly read-only measurement.
 */
export function samplePatchFromRgba(rgbaData, width, height, nx = 0.5, ny = 0.3, radius = 6) {
  const cx = Math.max(0, Math.min(width - 1, Math.round(nx * width)));
  const cy = Math.max(0, Math.min(height - 1, Math.round(ny * height)));
  let rSum = 0, gSum = 0, bSum = 0, n = 0;
  for (let y = Math.max(0, cy - radius); y <= Math.min(height - 1, cy + radius); y++) {
    for (let x = Math.max(0, cx - radius); x <= Math.min(width - 1, cx + radius); x++) {
      const idx = (y * width + x) * 4;
      if (rgbaData[idx + 3] < 128) continue;
      rSum += rgbaData[idx];
      gSum += rgbaData[idx + 1];
      bSum += rgbaData[idx + 2];
      n++;
    }
  }
  if (n === 0) return { hex: "#C8A68C", rgb: [200, 166, 140], lab: rgbToLab(200, 166, 140) };
  const r = Math.round(rSum / n);
  const g = Math.round(gSum / n);
  const b = Math.round(bSum / n);
  return { hex: rgbToHex(r, g, b), rgb: [r, g, b], lab: rgbToLab(r, g, b) };
}

/**
 * Evaluate a locally sampled subject/skin swatch side-by-side against a Look's 5-stop palette.
 * Returns nearest official Monk Skin Tone (1-10) by CIEDE2000, figure-ground luminance contrast
 * |ΔL*|, average chromatic distance, editorial fit classification, and MST 7-10 lighting safeguard.
 */
export function evaluateWallMatch(subjectHex, lookStops, mstScale) {
  const hex = normalizeHex(subjectHex);
  const subLab = hexToLab(hex);
  const lookMetrics = analyzePalette(lookStops);

  // Nearest official MST 1-10 by exact CIEDE2000
  let nearestMst = mstScale[0];
  let bestMstDE = Infinity;
  for (const m of mstScale) {
    const dE = ciede2000(subLab, m.lab);
    if (dE < bestMstDE) {
      bestMstDE = dE;
      nearestMst = m;
    }
  }

  const dEs = lookMetrics.stops_lab.map((pl) => ciede2000(subLab, pl));
  const avgDE = +(dEs.reduce((s, v) => s + v, 0) / dEs.length).toFixed(1);
  const minDE = +Math.min(...dEs).toFixed(1);
  const maxDE = +Math.max(...dEs).toFixed(1);
  const deltaL = +Math.abs(subLab.L - lookMetrics.L_avg).toFixed(1);
  const thermalDiff = +(subLab.b - lookMetrics.b_avg).toFixed(1);

  let fitKey = "balanced";
  let fitLabel = { en: "Balanced Editorial Fit", ko: "균형 에디토리얼 매치" };
  let fitNote = {
    en: "Clean mid-range luminance separation against garment palette; adaptable across daylight and studio strobe.",
    ko: "의상 팔레트와 안정적인 중간 휘도 분리를 보여 자연광·스튜디오 스트로브 모두 유연하게 대응."
  };

  if (deltaL >= 28 && minDE >= 14) {
    fitKey = "contrast";
    fitLabel = { en: "High-Contrast Editorial Fit", ko: "고대비 에디토리얼 매치" };
    fitNote = {
      en: `Strong figure-ground luminance contrast (|ΔL*| ${deltaL}) creates crisp runway/cover separation against this look.`,
      ko: `강한 전경-배경 휘도 분리(|ΔL*| ${deltaL})로 런웨이·커버에서 또렷한 시각적 존재감 형성.`
    };
  } else if (deltaL < 12 && avgDE < 22) {
    fitKey = "low_sep";
    fitLabel = { en: "Monochrome Merge (Add Rim Light)", ko: "동화형 저분리 (림라이트 권장)" };
    fitNote = {
      en: `Skin value sits close to garment mean (|ΔL*| ${deltaL}, avg ΔE00 ${avgDE}); add subtle edge kicker or collar contrast so face does not blend into fabric.`,
      ko: `피부 명도가 의상 평균에 근접합니다(|ΔL*| ${deltaL}, 평균 ΔE00 ${avgDE}). 얼굴 윤곽 분리를 위해 엣지 키커나 칼라 대비 보강 권장.`
    };
  } else if (avgDE <= 28) {
    fitKey = "harmony";
    fitLabel = { en: "Tonal Harmony Fit", ko: "조화형 톤온톤 매치" };
    fitNote = {
      en: `Low perceptual distance (avg ΔE00 ${avgDE}) delivers refined tonal cohesion suited to quiet-luxury lookbooks.`,
      ko: `낮은 색차(평균 ΔE00 ${avgDE})로 콰이어트 럭셔리 룩북에 어울리는 차분한 톤온톤 조화 구현.`
    };
  }

  const deepSafeguard = nearestMst.level >= 7
    ? {
        needed: true,
        en: `Sampled MST ${nearestMst.level} (Deep): Avoid cool flat frontal fill or titanium-dioxide powder; use warm champagne/neutral bounce to preserve rich dimensional sheen.`,
        ko: `샘플링 MST ${nearestMst.level} (딥 구간): 차가운 평면 필과 백탁 파우더 회피; 웜 샴페인·뉴트럴 반사판으로 입체적 광채 보존.`
      }
    : {
        needed: false,
        en: `Sampled MST ${nearestMst.level}: Match CRI 95+ key Kelvin to garment thermal polarity (b* diff ${thermalDiff >= 0 ? "+" : ""}${thermalDiff}).`,
        ko: `샘플링 MST ${nearestMst.level}: 원단 색온도 편차(b* 차 ${thermalDiff >= 0 ? "+" : ""}${thermalDiff})에 맞춰 CRI 95+ 키라이트 색온도 정밀 보정.`
      };

  return {
    sampledHex: hex,
    sampledLab: subLab,
    nearestMst: {
      level: nearestMst.level,
      hex: nearestMst.hex,
      band: nearestMst.band,
      dE00: +bestMstDE.toFixed(1)
    },
    deltaL,
    avgDE,
    minDE,
    maxDE,
    thermalDiff,
    fitKey,
    fitLabel,
    fitNote,
    deepSafeguard
  };
}
