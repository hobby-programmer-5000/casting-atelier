"""Build modular multi-division Casting Atelier atlas JSON from verified seed blueprint.

Computes exact CIE D65 CIELAB metrics for all 10 Monk Skin Tone swatches and all 20 seed
editorial archetypes, attaching fashion pre-production metadata (sample frame EU/US/KR,
lighting & HMU recipe, movement direction, chromatic conflict guardrails) cleanly tagged
with epistemic provenance tiers.
"""

from __future__ import annotations

import json
import math
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SEED_BP = ROOT.parent / "textured-gradient-models" / "research" / "model_profiles_blueprint.json"
OUT_ATLAS = ROOT / "data" / "atlas.json"

# Official 10-step Monk Skin Tone Scale (skintone.google; Heldreth et al., 2024)
MST_OFFICIAL = [
    {"level": 1,  "hex": "#f6ede4", "band": "light",  "label_en": "MST 1 — Very Light / Porcelain",      "label_ko": "MST 1 — 극명도 / 포슬린"},
    {"level": 2,  "hex": "#f3e7db", "band": "light",  "label_en": "MST 2 — Light Ivory",                 "label_ko": "MST 2 — 라이트 아이보리"},
    {"level": 3,  "hex": "#f7ead0", "band": "light",  "label_en": "MST 3 — Light Warm / Sand Ivory",     "label_ko": "MST 3 — 라이트 웜 아이보리"},
    {"level": 4,  "hex": "#eadaba", "band": "medium", "label_en": "MST 4 — Light-Medium / Neutral Buff", "label_ko": "MST 4 — 라이트 미디엄 / 뉴트럴 버프"},
    {"level": 5,  "hex": "#d7bd96", "band": "medium", "label_en": "MST 5 — Medium Golden / Olive",       "label_ko": "MST 5 — 미디엄 골든 / 올리브"},
    {"level": 6,  "hex": "#a07e56", "band": "medium", "label_en": "MST 6 — Medium-Tan / Bronze",         "label_ko": "MST 6 — 미디엄 탠 / 브론즈"},
    {"level": 7,  "hex": "#825c43", "band": "deep",   "label_en": "MST 7 — Tan-Deep / Chestnut",         "label_ko": "MST 7 — 탠 딥 / 체스트넛"},
    {"level": 8,  "hex": "#604134", "band": "deep",   "label_en": "MST 8 — Deep Espresso / Umber",       "label_ko": "MST 8 — 딥 에스프레소 / 엄버"},
    {"level": 9,  "hex": "#3a312a", "band": "deep",   "label_en": "MST 9 — Rich Ebony",                  "label_ko": "MST 9 — 리치 에보니"},
    {"level": 10, "hex": "#292420", "band": "deep",   "label_en": "MST 10 — Deepest Obsidian Ebony",     "label_ko": "MST 10 — 최심도 옵시디언 에보니"},
]


def hex_to_lab(hex_str: str) -> dict:
    h = hex_str.lstrip("#")
    r, g, b = int(h[0:2], 16) / 255.0, int(h[2:4], 16) / 255.0, int(h[4:6], 16) / 255.0

    def lin(c: float) -> float:
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4

    rl, gl, bl = lin(r), lin(g), lin(b)
    x = rl * 0.4124564 + gl * 0.3575761 + bl * 0.1804375
    y = rl * 0.2126729 + gl * 0.7151522 + bl * 0.0721750
    z = rl * 0.0193339 + gl * 0.1191920 + bl * 0.9503041
    xn, yn, zn = 0.95047, 1.00000, 1.08883

    def f(t: float) -> float:
        return t ** (1 / 3) if t > (6 / 29) ** 3 else t / (3 * (6 / 29) ** 2) + 4 / 29

    fx, fy, fz = f(x / xn), f(y / yn), f(z / zn)
    L = 116 * fy - 16
    a = 500 * (fx - fy)
    b_val = 200 * (fy - fz)
    C = math.hypot(a, b_val)
    # Individual Typology Angle (Chardon et al., 1991 / Del Bino & Bernerd, 2013)
    ita = math.degrees(math.atan2(L - 50.0, b_val)) if abs(b_val) > 1e-6 else (90.0 if L >= 50 else -90.0)
    return {
        "L": round(L, 1),
        "a": round(a, 1),
        "b": round(b_val, 1),
        "C": round(C, 1),
        "ita_deg": round(ita, 1),
    }


def cm_to_ft_in(cm: int) -> str:
    total_in = round(cm / 2.54)
    ft, inch = divmod(total_in, 12)
    return f"{ft}'{inch}\""


# Per-archetype Fashion Pre-Production Studio enrichment (Editorial Heuristics cleanly separated from CIELAB)
STUDIO_META = {
    "01": {
        "division_key": "runway",
        "mst_range": [2, 3],
        "fabric_family": "twill_wool",
        "sample_frame": {"en": "Linear Sample · EU 34–36 / US 2–4 / KR 44–55", "ko": "리니어 샘플 · EU 34–36 / US 2–4 / KR 44–55"},
        "lighting_hmu": {
            "en": "Key 5200K directional hard strobe through diagonal gobo (45°); warm 3400K peach rim fill; velvet semi-matte skin prep, dusty-rose satin lip, sleek swept-back hair.",
            "ko": "5200K 사선 고보(45°) 디렉셔널 키라이트 + 3400K 피치 림 필; 벨벳 세미매트 피부 프렙, 더스티 로즈 새틴 립, 슬릭 백 헤어."
        },
        "movement": {
            "en": "Measured editorial stillness with crisp collar-axis turns; clean three-quarter shoulder angles.",
            "ko": "절제된 에디토리얼 정적 포즈와 선명한 쇄골 축 회전, 깔끔한 3/4 숄더 앵글."
        },
        "avoid": {
            "en": "Avoid heavy golden self-tanner or high-gloss strobe bounce that flattens the indigo-to-peach thermal transition.",
            "ko": "인디고→피치 온도 전이를 무너뜨리는 과도한 골든 태닝 톤이나 강한 글로시 스트로브 반사 주의."
        },
    },
    "02": {
        "division_key": "runway",
        "mst_range": [8, 8],
        "fabric_family": "pleated_silk",
        "sample_frame": {"en": "Sculptural Tall · EU 34–36 / US 2–4 / KR 44–55", "ko": "조각적 장신 · EU 34–36 / US 2–4 / KR 44–55"},
        "lighting_hmu": {
            "en": "Large diffused 4800K softbox + warm gold/champagne bounce (avoid cold white bounce to prevent ash/gray cast on MST 8); hydrated silky-satin skin prep, cocoa-nude lip.",
            "ko": "대형 디퓨즈 4800K 소프트박스 + 웜 샴페인 반사판(MST 8 피부 백화·회색기 방지를 위해 차가운 화이트 바운스 회피); 실키 새틴 피부 프렙, 코코아 누드 립."
        },
        "movement": {
            "en": "Unrushed quiet-luxury runway stride with long, fluid rib-cage posture allowing micro-pleats to catch shadow.",
            "ko": "마이크로 플리츠가 그림자를 머금도록 느리고 유려한 콰이어트 럭셔리 런웨이 보폭."
        },
        "avoid": {
            "en": "Avoid titanium-dioxide matte powder or cool 6500K direct on-axis flash that creates gray flashback on MST 8 skin.",
            "ko": "MST 8 피부에 회색 플래시백을 유발하는 티타늄디옥사이드 매트 파우더와 6500K 직광 플래시 금지."
        },
    },
    "03": {
        "division_key": "beauty",
        "mst_range": [1, 2],
        "fabric_family": "sheer_chiffon",
        "sample_frame": {"en": "Fine-Boned Editorial · EU 32–34 / US 0–2 / KR 44", "ko": "섬세한 골격 · EU 32–34 / US 0–2 / KR 44"},
        "lighting_hmu": {
            "en": "Centered soft beauty dish behind translucent scrim (4400K cream core) + deep negative fill on outer edges; pearlescent dewy skin, blurred taupe-rose lip, wispy ash waves.",
            "ko": "중앙 4400K 크림 톤 뷰티디시 + 좌우 강한 네거티브 필(아치형 명도 재현); 펄리 듀이 피부, 블러드 토프 로즈 립, 가벼운 애시 웨이브."
        },
        "movement": {
            "en": "Micro-tilt chin angles and relaxed breathy stillness built for 85mm–105mm tight beauty framing.",
            "ko": "85~105mm 클로즈업 뷰티 프레이밍에 맞춘 미세한 턱 각도 변화와 부드러운 정적 호흡."
        },
        "avoid": {
            "en": "Avoid sharp graphic eyeliner or heavy bronzer that breaks the low-chroma (C_avg 8.0) silver-halide dream mood.",
            "ko": "저채도(C_avg 8.0) 필름 그레인 무드를 깨뜨리는 굵은 그래픽 아이라인이나 진한 브론저 회피."
        },
    },
    "04": {
        "division_key": "avant",
        "mst_range": [3, 4],
        "fabric_family": "technical_mesh",
        "sample_frame": {"en": "Sharp Runway Linear · EU 34–36 / US 2–4 / KR 44–55", "ko": "샤프 런웨이 리니어 · EU 34–36 / US 2–4 / KR 44–55"},
        "lighting_hmu": {
            "en": "Hard split studio gels: deep cobalt CTB key camera-left + saturated CTO sunset-orange kicker camera-right; glass-satin base, crisp burnt-tangerine matte lip, razor-sharp bob.",
            "ko": "강한 스플릿 젤 조명(좌측 딥 코발트 CTB + 우측 고채도 CTO 오렌지 키커); 글래스 새틴 베이스, 선명한 번트 탠저린 매트 립, 샤프 보브."
        },
        "movement": {
            "en": "Decisive graphic runway pivot with locked shoulder planes and high-contrast camera eye contact.",
            "ko": "각진 어깨 평면을 고정한 강렬한 그래픽 피벗과 높은 시선 집중도."
        },
        "avoid": {
            "en": "Avoid muted pink blush or diffused flat lighting; this palette relies on extreme b_span (88.2) thermal tension.",
            "ko": "b_span 88.2의 극단적 냉온 대비가 핵심이므로 밋밋한 플랫 조명이나 흐린 핑크 블러셔 회피."
        },
    },
    "05": {
        "division_key": "resort",
        "mst_range": [2, 3],
        "fabric_family": "eyelet_wool",
        "sample_frame": {"en": "Natural Slim Lookbook · EU 36 / US 4 / KR 55", "ko": "내추럴 슬림 룩북 · EU 36 / US 4 / KR 55"},
        "lighting_hmu": {
            "en": "Cool-to-warm cross-daylight simulation (5600K cool steel fill + soft 4200K blush-dawn key); fresh semi-matte skin with light coastal cheek flush, low windswept ponytail.",
            "ko": "5600K 스틸 쿨 필 + 4200K 블러시 던 키의 자연광 시뮬레이션; 맑은 세미매트 피부와 은은한 홍조, 자연스러운 로우 포니테일."
        },
        "movement": {
            "en": "Relaxed modern lookbook walk with natural arm swing and candid mid-step pauses.",
            "ko": "자연스러운 팔 스윙과 일상적인 스텝 멈춤이 살아있는 모던 룩북 워킹."
        },
        "avoid": {
            "en": "Avoid over-sculpted heavy contouring or theatrical couture stiffness that fights understated daylight realism.",
            "ko": "절제된 새벽 자연광 무드와 충돌하는 과한 컨투어링이나 연극적인 하이패션 과잉 포즈 회피."
        },
    },
    "06": {
        "division_key": "runway",
        "mst_range": [1, 2],
        "fabric_family": "heavy_boucle",
        "sample_frame": {"en": "Statuesque Couture · EU 34 / US 2 / KR 44", "ko": "조각적 꾸뛰르 · EU 34 / US 2 / KR 44"},
        "lighting_hmu": {
            "en": "Single-source high-angle Rembrandt softbox camera-left + deep black flags camera-right for ΔL* 86.3 chiaroscuro; powdery velvet matte skin, pale brushed brows, loose dark braid.",
            "ko": "ΔL* 86.3 명암비를 살리는 좌상단 단일 렘브란트 소프트박스 + 우측 블랙 플래그; 파우더리 벨벳 매트 피부, 옅은 브로우, 느슨한 브레이드."
        },
        "movement": {
            "en": "Painterly three-quarter stillness with elongated neck angle holding heavy bouclé drapery cleanly.",
            "ko": "무거운 부클레 드레이프를 정적으로 받아내는 회화적 3/4 측면 정지와 긴 목선 연출."
        },
        "avoid": {
            "en": "Avoid dewy highlighter or dual fill lights that wash out the deep pine-black (L* 3.3) engraving shadows.",
            "ko": "깊은 파인 블랙(L* 3.3) 동판화 음영을 날려버리는 광채 하이라이터나 양면 필라이트 회피."
        },
    },
    "07": {
        "division_key": "resort",
        "mst_range": [4, 5],
        "fabric_family": "woven_linen",
        "sample_frame": {"en": "Athletic Contemporary · EU 36–38 / US 4–6 / KR 55–66", "ko": "애슬레틱 컨템포러리 · EU 36–38 / US 4–6 / KR 55–66"},
        "lighting_hmu": {
            "en": "Bright 5200K sun-dappled key through botanical cucoloris + crisp white bounce; hydrated satin-dewy skin preserving natural nose freckles, sheer apricot-coral lip.",
            "ko": "보태니컬 쿠콜로리스(나뭇잎 그림자)를 통과한 5200K 자연광 키 + 화이트 바운스; 자연 주근깨를 살린 촉촉한 새틴 피부, 시어 애프리콧 립."
        },
        "movement": {
            "en": "Buoyant over-the-shoulder glance and agile resort motion; warm expressive micro-smile for campaign versatility.",
            "ko": "경쾌한 어깨 너머 시선과 활기 있는 리조트 무브먼트, 캠페인 활용도 높은 자연스러운 미소."
        },
        "avoid": {
            "en": "Avoid cool ash foundation undertones that turn sallow or muddy next to high-yellow yuzu (b_avg +29.4).",
            "ko": "강한 황색기(b_avg +29.4) 옆에서 칙칙하게 뜨는 쿨 애시 톤 파운데이션 회피."
        },
    },
    "08": {
        "division_key": "avant",
        "mst_range": [1, 2],
        "fabric_family": "technical_organza",
        "sample_frame": {"en": "Androgynous Linear · EU 34–36 / US 2–4 / KR 44–55", "ko": "앤드로지너스 리니어 · EU 34–36 / US 2–4 / KR 44–55"},
        "lighting_hmu": {
            "en": "Cool 6200K crisp frontal beauty ring + specular cyan-mint rim separating silhouette from backlit LED bokeh wall; cool glass-satin cheek sheen, bleached/icy slicked hair.",
            "ko": "6200K 쿨 프런탈 라이트 + 백라이트 LED 보케 벽면과 윤곽을 분리하는 시안-민트 림라이트; 쿨 글래스 새틴 치크, 슬릭 플래티넘 헤어."
        },
        "movement": {
            "en": "Precision robotic-minimalist runway line with sharp joint geometry and cool detached gaze.",
            "ko": "관절 선이 또렷하게 드러나는 미니멀·퓨처리스틱 런웨이 워킹과 차가운 시선 처리."
        },
        "avoid": {
            "en": "Avoid warm terracotta blush or soft romantic curls that clash with the 13 px LED matrix tech syntax.",
            "ko": "13 px LED 매트릭스 테크 무드와 충돌하는 따뜻한 테라코타 블러셔나 로맨틱 웨이브 회피."
        },
    },
    "09": {
        "division_key": "resort",
        "mst_range": [4, 4],
        "fabric_family": "structured_knit",
        "sample_frame": {"en": "Modern Tailored · EU 36 / US 4 / KR 55", "ko": "모던 테일러드 · EU 36 / US 4 / KR 55"},
        "lighting_hmu": {
            "en": "Clean 5500K open-shade daylight emulation with soft overhead book light; neutral matte-satin skin, straight groomed brows, MLBB lip, tight low bun.",
            "ko": "부드러운 오버헤드 북라이트 기반 5500K 오픈 셰이드 자연광; 뉴트럴 매트-새틴 피부, 정돈된 일자 브로우, MLBB 립, 로우 번."
        },
        "movement": {
            "en": "Grounded balanced posture with clean vertical tailoring lines built for e-commerce and minimal luxury lookbooks.",
            "ko": "테일러링 수직선이 깨끗하게 떨어지는 안정적 스탠스와 정제된 룩북 포즈."
        },
        "avoid": {
            "en": "Avoid extreme colored gels or overly glossy skin prep that disrupts clean sky-to-sage tonal clarity.",
            "ko": "스카이-세이지 색채 명료도를 흐리는 강한 컬러 젤이나 과도한 유분 광택 회피."
        },
    },
    "10": {
        "division_key": "runway",
        "mst_range": [5, 6],
        "fabric_family": "ribbed_silk",
        "sample_frame": {"en": "Tall Architectural Runway · EU 34–36 / US 2–4 / KR 44–55", "ko": "장신 아키텍처 런웨이 · EU 34–36 / US 2–4 / KR 44–55"},
        "lighting_hmu": {
            "en": "Vertical strip-box side keys (5000K) refracted past reeded fluted glass panels + warm sand kicker at lower hem; damp satin olive-bronze skin prep, wet-look slicked espresso hair.",
            "ko": "플루티드 글라스 패널을 스치는 수직 스트립박스(5000K) 사이드 키 + 하단 웜 샌드 키커; 댐프 새틴 피부 프렙, 웨트 룩 슬릭 헤어."
        },
        "movement": {
            "en": "Elongated vertical column poise with unhurried turns that accentuate rib-knit refraction and 181 cm stature.",
            "ko": "181 cm 수직 실루엣과 리브 니트 굴절감을 살리는 길고 안정적인 컬럼 포즈."
        },
        "avoid": {
            "en": "Avoid flat wide umbrellas that erase vertical specular rib highlights on silk and skin.",
            "ko": "실크와 피부 위의 수직 하이라이트를 지워버리는 넓은 평면 엄브렐러 조명 회피."
        },
    },
    "11": {
        "division_key": "resort",
        "mst_range": [3, 3],
        "fabric_family": "bias_silk",
        "sample_frame": {"en": "Fluid Elongated · EU 34–36 / US 2–4 / KR 44–55", "ko": "플루이드 롱라인 · EU 34–36 / US 2–4 / KR 44–55"},
        "lighting_hmu": {
            "en": "Cool 5800K soft key + water-tray specular projector throwing subtle caustic ripples across backdrop and collarbones; sheer dewy mist finish, damp beach-waved hair.",
            "ko": "5800K 쿨 소프트 키 + 워터 트레이 커스틱 파문 반사; 쇄골 중심 시어 듀이 미스트 피니시, 촉촉한 비치 웨이브."
        },
        "movement": {
            "en": "Continuous diagonal dancer-like motion letting bias-cut silk swing fluidly mid-frame.",
            "ko": "바이어스 컷 실크가 자연스럽게 흐르도록 끊김 없는 대각선 댄서형 무브먼트."
        },
        "avoid": {
            "en": "Avoid rigid architectural blocking or heavy matte powder that contradicts aquatic transparency.",
            "ko": "수면 투명도와 어긋나는 경직된 각진 포즈나 두꺼운 매트 파우더 회피."
        },
    },
    "12": {
        "division_key": "beauty",
        "mst_range": [2, 2],
        "fabric_family": "tiered_organza",
        "sample_frame": {"en": "Porcelain Minimal · EU 34 / US 2 / KR 44", "ko": "포슬린 미니멀 · EU 34 / US 2 / KR 44"},
        "lighting_hmu": {
            "en": "Ultra-soft wrap-around 5000K silk scrim light with gentle blush-dawn upper bounce; air-light silk-powder soft matte finish, diffused peach-blush gradient lip, low chignon.",
            "ko": "부드러운 5000K 실크 스크림 랩어라운드 조명 + 은은한 새벽 피치 바운스; 가벼운 실크 파우더 매트, 그라데이션 피치 립, 로우 시뇽."
        },
        "movement": {
            "en": "Serene front-facing symmetry and quiet stillness honoring stepped organza contour tiers.",
            "ko": "오간자 등고선 레이어와 조화를 이루는 차분한 정면 대칭과 고요한 정지감."
        },
        "avoid": {
            "en": "Avoid harsh direct Fresnel spots or overly saturated coral lips that overpower pastel L_max 93.3 delicacy.",
            "ko": "L_max 93.3의 파스텔 섬세함을 덮어버리는 강한 직광 프레넬이나 과포화 코랄 립 회피."
        },
    },
    "13": {
        "division_key": "avant",
        "mst_range": [1, 1],
        "fabric_family": "dense_boucle",
        "sample_frame": {"en": "Minimalist Architectural · EU 34–36 / US 2–4 / KR 44–55", "ko": "미니멀 아키텍처 · EU 34–36 / US 2–4 / KR 44–55"},
        "lighting_hmu": {
            "en": "Crisp north-facing winter skylight simulation (6500K large window diffusion) with clean concrete bounce; cool porcelain satin-matte base free of yellow tint, sheer taupe-nude lip.",
            "ko": "북향 겨울 천창 6500K 대형 디퓨전 + 콘크리트 반사; 황색기를 뺀 쿨 포슬린 새틴 매트 베이스, 시어 토프 누드 립."
        },
        "movement": {
            "en": "Stoic minimal stride with exact vertical spine alignment; zero theatrical gestures.",
            "ko": "불필요한 제스처를 배제한 수직 정렬 스탠스와 정제된 미니멀 워킹."
        },
        "avoid": {
            "en": "Avoid warm tungsten fill (3200K) or bronzer; this near-achromatic palette (C_avg 5.5, b_span 3.2) exposes color casts instantly.",
            "ko": "거의 무채색(C_avg 5.5, b_span 3.2)이라 색 편차가 즉시 드러나므로 3200K 텅스텐 필이나 브론저 절대 회피."
        },
    },
    "14": {
        "division_key": "beauty",
        "mst_range": [3, 4],
        "fabric_family": "dotted_tulle",
        "sample_frame": {"en": "Petite Beauty · EU 32–34 / US 0–2 / KR 44 (164–170 cm)", "ko": "쁘띠 뷰티 · EU 32–34 / US 0–2 / KR 44 (164–170 cm)"},
        "lighting_hmu": {
            "en": "Warm 3200K paper-lantern China-ball key close to face + cool 5600K muted slate ambient backdrop; candlelit satin skin glow, crisp golden pinpoint eye catchlights, rosy-beige satin lip.",
            "ko": "얼굴 가까이 배치한 3200K 한지 차이나볼 키라이트 + 5600K 저녁 슬레이트 배경광; 촛불 새틴 광채와 따뜻한 눈동자 캐치라이트, 로지 베이지 립."
        },
        "movement": {
            "en": "Intimate eye-level camera engagement with delicate shoulder inclination for close beauty & jewelry cuts.",
            "ko": "뷰티·주얼리 클로즈업에 맞춘 친밀한 아이레벨 응시와 섬세한 어깨 기울기."
        },
        "avoid": {
            "en": "Avoid wide 24mm distortion or harsh overhead strobe that flattens the 50%-peak warm center aura.",
            "ko": "중앙 50% 정점의 따뜻한 등불 아우라를 깨뜨리는 광각 왜곡이나 강한 탑 스트로브 회피."
        },
    },
    "15": {
        "division_key": "resort",
        "mst_range": [6, 6],
        "fabric_family": "brushed_suede",
        "sample_frame": {"en": "Athletic Location · EU 36–38 / US 4–6 / KR 55–66", "ko": "애슬레틱 로케이션 · EU 36–38 / US 4–6 / KR 55–66"},
        "lighting_hmu": {
            "en": "Low golden-dusk directional key (3800K) balanced against deep coastal twilight blue fill (6500K); dry velvet-matte skin retaining real texture, matte terracotta-nude lip, wind-lifted chestnut hair.",
            "ko": "낮은 3800K 석양 직사광 키 + 6500K 해안 황혼 블루 필; 피부결을 살린 드라이 벨벳 매트, 매트 테라코타 누드 립, 바람에 날리는 체스트넛 헤어."
        },
        "movement": {
            "en": "Grounded wind-resistant location stance with confident stride across uneven outdoor terrain.",
            "ko": "야외 해안·모래 지형과 바람 속에서도 중심이 흔들리지 않는 단단한 로케이션 스탠스."
        },
        "avoid": {
            "en": "Avoid overly retouched plastic skin smoothing or glossy lip oils that fight 4 px dry mezzotint grain.",
            "ko": "4 px 건조한 메조틴트 입자감과 충돌하는 과도한 피부 블러 리터칭이나 글로시 립 오일 회피."
        },
    },
    "16": {
        "division_key": "resort",
        "mst_range": [5, 6],
        "fabric_family": "quilted_leather",
        "sample_frame": {"en": "Curvilinear Heritage · EU 38–42 / US 6–10 / KR 66–77", "ko": "커빌리니어 헤리티지 · EU 38–42 / US 6–10 / KR 66–77"},
        "lighting_hmu": {
            "en": "Warm 3600K golden-hour cross-key raking across quilted leather + amber reflector fill; luminous golden-satin skin warmth, spiced-terracotta satin lip, voluminous chestnut-auburn curls.",
            "ko": "퀼팅 가죽 질감을 훑는 3600K 골든아워 사광 키 + 앰버 반사판 필; 따뜻한 골든 새틴 광채, 스파이스드 테라코타 립, 풍성한 오번 컬."
        },
        "movement": {
            "en": "Commanding grounded turns showcasing structured leather weight and natural curvilinear drape.",
            "ko": "중량감 있는 퀼팅 가죽과 입체적인 실루엣이 자연스럽게 살아나는 안정적 턴."
        },
        "avoid": {
            "en": "Avoid cool fluorescent green-cyan spill that turns caramel-terracotta (b_avg +23.0) muddy.",
            "ko": "캐러멜·테라코타(b_avg +23.0)를 탁하게 만드는 차가운 형광 그린·시안 누광 회피."
        },
    },
    "17": {
        "division_key": "beauty",
        "mst_range": [3, 4],
        "fabric_family": "basketweave_tweed",
        "sample_frame": {"en": "Contemporary Commercial-Editorial · EU 36 / US 4 / KR 55", "ko": "컨템포러리 커머셜-에디토리얼 · EU 36 / US 4 / KR 55"},
        "lighting_hmu": {
            "en": "High-key overcast softbox wall (5400K, low 2:1 contrast ratio matching ΔL* 28.9) + gentle coral bounce; soft peach-velvet skin with light freckles, blurred persimmon-coral stain.",
            "ko": "ΔL* 28.9의 좁은 명암비에 맞춘 5400K 하이키 소프트박스(2:1 저대비) + 은은한 코랄 바운스; 복숭아 벨벳 피부와 블러드 퍼시몬 립."
        },
        "movement": {
            "en": "Approachable modern editorial presence with effortless facial warmth and natural shoulder turn.",
            "ko": "친근하면서도 세련된 현대적 에디토리얼 표정과 부담 없는 숄더 턴."
        },
        "avoid": {
            "en": "Avoid deep black negative fill or harsh hard snoots that destroy the airy high-key (L_min 52.7) haze.",
            "ko": "L_min 52.7의 밝은 하이키 헤이즈를 깨뜨리는 강한 블랙 네거티브 필이나 하드 스누트 회피."
        },
    },
    "18": {
        "division_key": "avant",
        "mst_range": [5, 5],
        "fabric_family": "graphic_jacquard",
        "sample_frame": {"en": "Angular Avant-Garde · EU 34–36 / US 2–4 / KR 44–55", "ko": "앵귤러 아방가르드 · EU 34–36 / US 2–4 / KR 44–55"},
        "lighting_hmu": {
            "en": "Dual opposing gels: warm ember-copper key (3200K) + icy glacier-cyan edge kicker (7000K) carving diamond cheekbones; sculpted satin olive-bronze base, deep plum-burgundy satin lip.",
            "ko": "양면 대비 젤(3200K 웜 엠버 키 + 7000K 아이시 글레이셔 키커)로 광대 골격 강조; 스컬프티드 새틴 베이스, 딥 플럼 버건디 립."
        },
        "movement": {
            "en": "Sharp asymmetric couture angles and intense directional eye-line matching micro-checker jacquard tension.",
            "ko": "마이크로 체커 자카드의 시각적 긴장감에 맞춘 날카로운 비대칭 앵글과 강렬한 시선."
        },
        "avoid": {
            "en": "Avoid single flat frontal strobe that blends oxblood and glacier-cyan into dull muddy gray.",
            "ko": "옥스블러드와 글레이셔 시안을 탁한 회색으로 뭉개버리는 단조로운 정면 스트로브 회피."
        },
    },
    "19": {
        "division_key": "avant",
        "mst_range": [2, 2],
        "fabric_family": "lacquered_satin",
        "sample_frame": {"en": "Crisp Architectural · EU 34 / US 2 / KR 44", "ko": "크리스프 아키텍처 · EU 34 / US 2 / KR 44"},
        "lighting_hmu": {
            "en": "Clean ceramic frontal beauty key (5400K) + horizontal linear tube-light backdrop (warm vermilion/amber phosphor streak); smooth ceramic-satin ivory skin, opaque torii-vermilion lip, obsidian straight hair.",
            "ko": "5400K 세라믹 정면 뷰티 키 + 수평 튜브 라이트 배경(버밀리온 주사선 발광); 매끄러운 세라믹 새틴 피부, 선명한 토리이 버밀리온 립, 직모 흑발."
        },
        "movement": {
            "en": "Ceremonious upright stillness and deadpan high-contrast editorial symmetry.",
            "ko": "정자세의 의식적 정적감과 고대비 에디토리얼 대칭 구도."
        },
        "avoid": {
            "en": "Avoid warm tan contouring or messy textured waves that dilute the crisp black-ivory-vermilion graphic contrast.",
            "ko": "흑발·아이보리·주홍의 선명한 그래픽 대비를 흐리는 브론징 컨투어나 부스스한 웨이브 회피."
        },
    },
    "20": {
        "division_key": "runway",
        "mst_range": [8, 9],
        "fabric_family": "sculpted_wool_satin",
        "sample_frame": {"en": "Iconic Cover & Runway · EU 34–38 / US 2–6 / KR 44–66", "ko": "아이코닉 커버·런웨이 · EU 34–38 / US 2–6 / KR 44–66"},
        "lighting_hmu": {
            "en": "Crisp editorial parabolic reflector (5400K) with controlled specular sheen + warm neutral rim to preserve deep-ebony luminosity without gray cast (MST 8–9 safeguard); crisp carmine-red matte lip, sculpted buzz cut.",
            "ko": "정밀한 스페큘러 광택을 살리는 5400K 파라볼릭 리플렉터 + MST 8–9 깊은 피부의 회색 캐스트를 막는 웜 뉴트럴 림라이트; 카민 레드 매트 립, 스컬프티드 버즈컷."
        },
        "movement": {
            "en": "Commanding finale runway authority with broad-balanced shoulder lock and unmistakable magazine-cover gaze.",
            "ko": "피날레 룩을 장악하는 당당한 숄더 락과 매거진 커버급 카리스마 시선."
        },
        "avoid": {
            "en": "Avoid flat over-exposed white fill or chalky matte finishing powders that dull MST 8–9 jewel-like contrast against crimson and blush.",
            "ko": "MST 8–9 피부와 크림슨·블러시의 보석 같은 대비를 흐리는 과노출 화이트 필이나 백탁 파우더 회피."
        },
    },
}

REFERENCES = [
    "Del Bino, S., & Bernerd, F. (2013). Variations in skin colour and the biological consequences of ultraviolet radiation exposure. British Journal of Dermatology, 169(Suppl. 3), 33–40. https://doi.org/10.1111/bjd.12529",
    "Elliot, A. J., & Maier, M. A. (2014). Color psychology: Effects of perceiving color on psychological functioning in humans. Annual Review of Psychology, 65(1), 95–120. https://doi.org/10.1146/annurev-psych-010213-115035",
    "Entwistle, J. (2002). The aesthetic economy: The production of value in the field of fashion modelling. Journal of Consumer Culture, 2(3), 317–339. https://doi.org/10.1177/146954050200200302",
    "Entwistle, J., & Wissinger, E. (2006). Keeping up appearances: Aesthetic labour in the fashion modelling industries of London and New York. The Sociological Review, 54(4), 774–794. https://doi.org/10.1111/j.1467-954X.2006.00671.x",
    "Fink, B., Grammer, K., & Matts, P. (2006). Visible skin color distribution plays a role in the perception of age, attractiveness, and health in female faces. Evolution and Human Behavior, 27(6), 433–442. https://doi.org/10.1016/j.evolhumbehav.2006.08.007",
    "Heldreth, C. M., Monk, E. P., Clark, A. T., Schumann, C., Eyee, X., & Ricco, S. (2024). Which skin tone measures are the most inclusive? An investigation of skin tone measures for artificial intelligence. ACM Journal on Responsible Computing, 1(1), 1–21. https://doi.org/10.1145/3632120",
    "Jonauskaite, D., Abu-Akel, A., Dael, N., Oberfeld, D., Abdel-Khalek, A. M., Al-Rasheed, A. S., Antonietti, J.-P., Bogushevskaya, V., Chamseddine, A., Chkonia, E., Corona, V., Fonseca-Pedrero, E., Griber, Y. A., Grimshaw, G., Hasan, A. A., Havelka, J., Hirnstein, M., Karlsson, B. S. A., Laurent, E., ... Mohr, C. (2020). Universal patterns in color-emotion associations are further shaped by linguistic and geographic proximity. Psychological Science, 31(10), 1245–1260. https://doi.org/10.1177/0956797620948810",
    "Little, A. C., Jones, B. C., & DeBruine, L. M. (2011). Facial attractiveness: Evolutionary based research. Philosophical Transactions of the Royal Society B: Biological Sciences, 366(1571), 1638–1659. https://doi.org/10.1098/rstb.2010.0404",
    "Ou, L., Luo, M. R., Woodcock, A., & Wright, A. (2004). A study of colour emotion and colour preference. Part I: Colour emotions for single colours. Color Research & Application, 29(3), 232–240. https://doi.org/10.1002/col.20010",
    "Palmer, S. E., & Schloss, K. B. (2010). An ecological valence theory of human color preference. Proceedings of the National Academy of Sciences, 107(19), 8877–8882. https://doi.org/10.1073/pnas.0906172107",
    "Perrett, D. I., & Sprengelmeyer, R. (2021). Clothing aesthetics: Consistent colour choices to match fair and tanned skin tones. i-Perception, 12(6), Article 20416695211053361. https://doi.org/10.1177/20416695211053361",
    "Russell, R. (2009). A sex difference in facial contrast and its exaggeration by cosmetics. Perception, 38(8), 1211–1219. https://doi.org/10.1068/p6331",
    "Saito, Y. (1997). The Japanese aesthetics of imperfection and insufficiency. The Journal of Aesthetics and Art Criticism, 55(4), 377–385. https://doi.org/10.2307/430925",
    "Sokolovsky, D. (2026). 20 textured gradients for your next project [X post by @heydamir, December 2]. https://x.com/heydamir/status/2127852614994075657",
    "Spence, C. (2011). Crossmodal correspondences: A tutorial review. Attention, Perception, & Psychophysics, 73(4), 971–995. https://doi.org/10.3758/s13414-010-0073-7",
    "Tamura, H., Mori, S., & Yamawaki, T. (1978). Textural features corresponding to visual perception. IEEE Transactions on Systems, Man, and Cybernetics, 8(6), 460–473. https://doi.org/10.1109/TSMC.1978.4309999",
]


def main() -> None:
    seed = json.loads(SEED_BP.read_text(encoding="utf-8"))

    mst_scale = []
    for item in MST_OFFICIAL:
        lab = hex_to_lab(item["hex"])
        mst_scale.append({**item, "lab": lab})

    archetypes = []
    for m in seed["models"]:
        mid = m["id"]
        meta = STUDIO_META[mid]
        stop_labs = [hex_to_lab(h) for h in m["stops"]]
        Ls = [s["L"] for s in stop_labs]
        Cs = [s["C"] for s in stop_labs]
        bs = [s["b"] for s in stop_labs]
        computed_cielab = {
            "dL": round(max(Ls) - min(Ls), 1),
            "L_min": round(min(Ls), 1),
            "L_max": round(max(Ls), 1),
            "L_avg": round(sum(Ls) / len(Ls), 1),
            "C_avg": round(sum(Cs) / len(Cs), 1),
            "C_max": round(max(Cs), 1),
            "b_avg": round(sum(bs) / len(bs), 1),
            "b_span": round(max(bs) - min(bs), 1),
            "stops_lab": stop_labs,
            "profile": m["cielab"]["profile"],
        }
        archetypes.append({
            "id": mid,
            "slug": m["slug"],
            "title": m["title"],
            "pack": "seed-womenswear-20",
            "gender_presentation": "womenswear",
            "age_band": "core-20s-30s",
            "division_key": meta["division_key"],
            "casting_category": m["casting_category"],
            "height_cm": m["height_cm"],
            "height_imperial": cm_to_ft_in(m["height_cm"]),
            "sample_frame": meta["sample_frame"],
            "mst_range": meta["mst_range"],
            "stops": m["stops"],
            "effect_seed": m["effect"],
            "fabric_family": meta["fabric_family"],
            "cielab": computed_cielab,
            "body": m["body"],
            "skin": m["skin"],
            "face": m["face"],
            "texture_translation": m["texture_translation"],
            "lighting_hmu": meta["lighting_hmu"],
            "movement": meta["movement"],
            "avoid": meta["avoid"],
            "portrait_img": f"assets/atlas/portraits/{mid}_{m['slug']}.jpg",
            "fullbody_img": f"assets/atlas/fullbody/{mid}_{m['slug']}_full.jpg",
        })

    atlas = {
        "schema_version": "2.0.0",
        "project": "Chroma Casting Atelier",
        "seed_credit": {
            "archive_repo": "https://github.com/hobby-programmer-5000/textured-gradient-models",
            "original_inspiration": "Damir Sokolovsky (@heydamir), '20 textured gradients for your next project' (X, Dec 2, 2026)",
            "original_url": "https://x.com/heydamir/status/2127852614994075657",
        },
        "legal_ethics": {
            "fwa_note_en": "Fictional archetype reference only — contains zero real-person likenesses and generates zero AI digital replicas. Designed for NDA-safe local pre-production alignment in full respect of the New York Fashion Workers Act (NY Labor Law Art. 36, effective June 19, 2025).",
            "fwa_note_ko": "100% 가상 아키타입 레퍼런스 전용 — 실존 인물 초상이나 AI 디지털 레플리카를 포함·생성하지 않습니다. 뉴욕 Fashion Workers Act(NY Labor Law Art. 36, 2025.06.19 발효)를 준수하는 NDA 안전 로컬 프리프로덕션 정렬 도구입니다.",
        },
        "mst_scale": mst_scale,
        "archetypes": archetypes,
        "references": REFERENCES,
    }

    OUT_ATLAS.write_text(json.dumps(atlas, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"Wrote {OUT_ATLAS} ({len(archetypes)} seed archetypes, {len(mst_scale)} MST reference tones, {len(REFERENCES)} refs)")


if __name__ == "__main__":
    main()
