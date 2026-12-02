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

# Phase 2 Expansion Pack (21-30): Original Chroma Casting Atelier multi-division editorial plates
# Fills Menswear (4), Non-Binary/Fluid (3), Mature 40-60+ (3), Curve/Plus (2), and MST 7 & MST 10.
EXPANSION_10 = [
    {
        "id": "21",
        "slug": "obsidian_tailoring",
        "title": "Obsidian Tailoring",
        "gender_presentation": "menswear",
        "age_band": "core_25_35",
        "frame_tag": "runway",
        "division_key": "runway",
        "casting_category": "Menswear Architectural Runway",
        "height_cm": 188,
        "mst_range": [10, 10],
        "stops": ["#0B0C10", "#1E222B", "#49505F", "#9BA1AE", "#E4E6EB"],
        "effect_seed": "brushed mohair wool (monochrome tailoring)",
        "fabric_family": "twill_wool",
        "profile": "dark->light",
        "sample_frame": {"en": "Menswear Tall Runway · EU 48 / US 38 / KR 100", "ko": "남성 장신 런웨이 · EU 48 / US 38 / KR 100"},
        "body": "Statuesque 188 cm linear menswear runway frame with crisp broad shoulders and long tailored trouser drape",
        "skin": "MST 10, deepest obsidian ebony with warm-neutral satin highlight sheen along cheekbones (zero gray flashback)",
        "face": "Sculpted angular bone structure, high cheekbones, calm commanding dark eyes, neat short sculpted natural fade",
        "texture_translation": "Double-breasted charcoal-to-obsidian brushed wool-mohair overcoat over crisp chalk-silver silk collared shirt and wide pleated wool trousers",
        "lighting_hmu": {
            "en": "5400K controlled parabolic key + warm champagne rim preserving dimensional MST 10 sheen without gray cast; hydrated oil-free satin skin prep, zero titanium-dioxide matte powder.",
            "ko": "5400K 파라볼릭 키 + 회색 백탁 없이 MST 10 피부 입체감을 살리는 웜 샴페인 림라이트; 유분 밸런스를 맞춘 새틴 피부 프렙, 티타늄디옥사이드 파우더 배제."
        },
        "movement": {
            "en": "Unflinching vertical runway stride with locked double-breasted shoulder plane and minimal arm swing.",
            "ko": "더블브레스티드 어깨선을 수직으로 고정한 흔들림 없는 런웨이 워킹과 절제된 팔 스윙."
        },
        "avoid": {
            "en": "Avoid cool 6500K flat frontal fill or chalky matte powder that lifts MST 10 shadows into dull gray.",
            "ko": "MST 10 암부를 탁한 회색으로 띄우는 6500K 플랫 정면 필과 백탁 매트 파우더 절대 회피."
        },
    },
    {
        "id": "22",
        "slug": "terracotta_loom",
        "title": "Terracotta Loom",
        "gender_presentation": "womenswear",
        "age_band": "core_25_35",
        "frame_tag": "curve",
        "division_key": "resort",
        "casting_category": "Curve & Sculptural Couture Editorial",
        "height_cm": 176,
        "mst_range": [7, 7],
        "stops": ["#2B1610", "#6B3422", "#A85434", "#D9936A", "#F2D3B3"],
        "effect_seed": "hand-loomed slub silk-linen (warm mineral)",
        "fabric_family": "heavy_boucle",
        "profile": "dark->light",
        "sample_frame": {"en": "Curve Couture · EU 42–46 / US 12–14 / KR 77–88", "ko": "커브 꾸뛰르 · EU 42–46 / US 12–14 / KR 77–88"},
        "body": "Sculptural curvilinear EU 44 hourglass couture build carrying heavy hand-loomed belted silk-linen with grounded authority",
        "skin": "MST 7, rich warm chestnut-bronze with luminous golden-satin finish and authentic natural skin texture",
        "face": "Expressive warm dark almond eyes, defined sculpted cheekbones, natural full brows, satin warm-terracotta lips, glossy voluminous espresso waves",
        "texture_translation": "Architectural belted hand-loomed terracotta-to-burnt-sienna raw silk-linen coat dress with wide shawl collar and espresso slingback heels",
        "lighting_hmu": {
            "en": "Raking 3800K golden-afternoon studio key + warm amber reflector fill emphasizing slub weave depth and MST 7 golden luminosity.",
            "ko": "핸드룸 직조 요철과 MST 7의 골든 광채를 함께 살리는 3800K 골든아워 사광 키 + 웜 앰버 반사판."
        },
        "movement": {
            "en": "Confident sculptural waist-axis turns allowing heavy linen wrap skirt to swing cleanly.",
            "ko": "묵직한 리넨 랩 스커트의 볼륨감이 살아나는 여유롭고 당당한 웨이스트 턴."
        },
        "avoid": {
            "en": "Avoid cool fluorescent green-blue bounce that muddies burnt-sienna terracotta and dulls MST 7 warmth.",
            "ko": "번트 시에나 원단과 MST 7 피부의 온기를 탁하게 만드는 쿨 형광·시안 반사광 회피."
        },
    },
    {
        "id": "23",
        "slug": "silvered_wool",
        "title": "Silvered Wool",
        "gender_presentation": "womenswear",
        "age_band": "mature_40_60",
        "frame_tag": "mature",
        "division_key": "runway",
        "casting_category": "Mature Quiet-Luxury Editorial (55–62)",
        "height_cm": 174,
        "mst_range": [2, 3],
        "stops": ["#1A1D24", "#464C57", "#8B9099", "#C6C7C9", "#F0EFEA"],
        "effect_seed": "brushed pearl cashmere (quiet monochrome)",
        "fabric_family": "matte_wool",
        "profile": "dark->light",
        "sample_frame": {"en": "Mature Tailored · EU 36–38 / US 4–6 / KR 55–66", "ko": "머추어 테일러드 · EU 36–38 / US 4–6 / KR 55–66"},
        "body": "Poised mature 174 cm editorial frame with serene upright posture suited to fluid cashmere layering and wide wool tailoring",
        "skin": "MST 2–3, clear neutral-cool ivory retaining authentic natural eye-corner expression lines in soft velvet-satin finish",
        "face": "Distinguished mature bone structure aged 56–60, natural silver-white sleek chin-length bob, calm pale hazel-gray eyes, muted rose-taupe satin lips",
        "texture_translation": "Sculptural brushed pearl-gray shawl-lapel cashmere long overcoat over fine warm-ivory turtleneck, fluid ivory wool trousers, and charcoal leather loafers",
        "lighting_hmu": {
            "en": "Large soft 5600K north-window diffusion modeling natural silver hair sheen and authentic fine lines gently (zero heavy matte baking).",
            "ko": "은발 광택과 자연스러운 표정 주름을 품격 있게 담아내는 5600K 대형 북창 디퓨전(과한 매트 파우더·인위적 블러 금지)."
        },
        "movement": {
            "en": "Calm, unhurried gallery stride with hands resting naturally in cashmere pockets and direct self-assured gaze.",
            "ko": "코트 포켓에 자연스럽게 손을 얹은 여유로운 갤러리 워킹과 흔들림 없는 시선."
        },
        "avoid": {
            "en": "Avoid heavy skin-smoothing retouching or harsh low-angle strobes that undermine quiet-luxury authenticity.",
            "ko": "콰이어트 럭셔리의 진정성을 해치는 과도한 주름 블러 리터칭이나 날카로운 로우앵글 직광 회피."
        },
    },
    {
        "id": "24",
        "slug": "basalt_monolith",
        "title": "Basalt Monolith",
        "gender_presentation": "menswear",
        "age_band": "mature_40_60",
        "frame_tag": "mature",
        "division_key": "runway",
        "casting_category": "Mature Menswear Heritage Tailoring (50–58)",
        "height_cm": 184,
        "mst_range": [7, 7],
        "stops": ["#161412", "#3C352E", "#75685A", "#B5A48F", "#E5DACB"],
        "effect_seed": "double-faced basalt & camel wool",
        "fabric_family": "matte_wool",
        "profile": "dark->light",
        "sample_frame": {"en": "Mature Menswear Tailored · EU 50 / US 40 / KR 100–105", "ko": "머추어 남성 테일러드 · EU 50 / US 40 / KR 100–105"},
        "body": "Commanding broad-shouldered 184 cm mature menswear silhouette built for heavy double-faced heritage coats and pleated wool tailoring",
        "skin": "MST 7, rich warm chestnut-bronze retaining authentic natural pores and distinguished mature character lines",
        "face": "Strong mature facial structure aged 52–57, close-cropped salt-and-pepper hair, neatly tailored silver-flecked beard, steady warm dark eyes",
        "texture_translation": "Double-faced basalt-espresso and sandstone-camel raw wool long overcoat over matte espresso merino turtleneck, pleated charcoal trousers, and espresso derby boots",
        "lighting_hmu": {
            "en": "Directional 4800K medium softbox + warm sandstone bounce preserving MST 7 warmth and tactile double-faced wool lapel separation.",
            "ko": "MST 7 피부 온기와 더블페이스 울 라펠 질감을 분리해 주는 4800K 디렉셔널 소프트박스 + 웜 샌드스톤 바운스."
        },
        "movement": {
            "en": "Grounded measured stance with poised stillness and authoritative heritage campaign presence.",
            "ko": "헤리티지 캠페인에 어울리는 단단한 무게중심과 차분한 정적 스탠스."
        },
        "avoid": {
            "en": "Avoid flat over-lit commercial ring lights or cold white fill that washes out beard silvering and MST 7 depth.",
            "ko": "수염의 실버 텍스처와 MST 7 깊이를 날려버리는 평면 링라이트·차가운 화이트 필 회피."
        },
    },
    {
        "id": "25",
        "slug": "chrome_organza",
        "title": "Chrome Organza",
        "gender_presentation": "nonbinary",
        "age_band": "emerging_18_25",
        "frame_tag": "avant",
        "division_key": "avant",
        "casting_category": "Non-Binary Avant-Garde Tech Editorial",
        "height_cm": 181,
        "mst_range": [1, 2],
        "stops": ["#0E1118", "#2B364A", "#7A8EA8", "#C4D3DF", "#EDF2F5"],
        "effect_seed": "translucent liquid-mercury organza",
        "fabric_family": "technical_organza",
        "profile": "dark->light",
        "sample_frame": {"en": "Non-Binary Elongated · EU 36–46 / S–M Fluid Frame", "ko": "논바이너리 롱라인 · EU 36–46 / S–M 플루이드 프레임"},
        "body": "Elongated angular androgynous 181 cm linear silhouette suited to sheer structured architectural layering",
        "skin": "MST 1–2, ultra-cool translucent porcelain with crisp glass-satin specular highlight along angular cheekbones",
        "face": "Razor-sharp androgynous East Asian / Eurasian bone structure, clean straight brows, cool piercing dark eyes, bare natural lips, slicked wet-look cropped black hair",
        "texture_translation": "Translucent silver-slate technical organza long trench coat with standing collar layered over matte obsidian turtleneck, wide black trousers, and square-toe boots",
        "lighting_hmu": {
            "en": "6200K crisp frontal beauty dish + metallic silver-blue edge rim lighting to illuminate translucent organza overlaps.",
            "ko": "반투명 오간자 겹침과 윤곽을 살리는 6200K 프런탈 뷰티디시 + 메탈릭 실버-블루 엣지 림라이트."
        },
        "movement": {
            "en": "Exact frontal symmetry and crisp angular stops highlighting translucent outer-layer silhouette.",
            "ko": "반투명 아우터 실루엣이 선명하게 드러나는 정면 대칭과 날카로운 앵귤러 스톱."
        },
        "avoid": {
            "en": "Avoid warm golden fill or romantic blush that clashes with liquid-mercury monochrome coolness.",
            "ko": "리퀴드 머큐리 쿨 모노크롬 무드와 어긋나는 웜 골든 필이나 따뜻한 블러셔 회피."
        },
    },
    {
        "id": "26",
        "slug": "ochre_travertine",
        "title": "Ochre Travertine",
        "gender_presentation": "menswear",
        "age_band": "core_25_35",
        "frame_tag": "resort",
        "division_key": "resort",
        "casting_category": "Menswear Contemporary Resort & Location",
        "height_cm": 185,
        "mst_range": [5, 6],
        "stops": ["#221F1A", "#5E513F", "#9E896B", "#CFB997", "#F2E7D3"],
        "effect_seed": "unbleached travertine raw linen",
        "fabric_family": "woven_linen",
        "profile": "dark->light",
        "sample_frame": {"en": "Menswear Balanced Lookbook · EU 48 / US 38 / KR 100", "ko": "남성 밸런스 룩북 · EU 48 / US 38 / KR 100"},
        "body": "Athletic-lean 185 cm menswear lookbook build with relaxed shoulder slope suited to soft-tailored unlined linen",
        "skin": "MST 5–6, warm golden olive-bronze retaining authentic outdoor skin texture and light natural sun warmth",
        "face": "Strong Mediterranean / Middle Eastern features, tousled dark espresso wavy hair, light natural stubble, warm steady dark brown eyes",
        "texture_translation": "Unbleached travertine-sand raw linen blazer over open-collar cream cotton knit polo, pleated espresso-stone linen trousers, and minimal brown leather sandals",
        "lighting_hmu": {
            "en": "Clean 5200K open-shade daylight raking diagonally across raw linen weave and architectural travertine columns; matte invisible grooming.",
            "ko": "생리넨 직조와 트래버틴 석재 기둥을 사선으로 비추는 5200K 오픈 셰이드 자연광; 티 나지 않는 매트 그루밍."
        },
        "movement": {
            "en": "Easy Mediterranean resort stride with relaxed shoulders and approachable editorial warmth.",
            "ko": "힘을 뺀 어깨선과 자연스러운 지중해 리조트 무드의 여유로운 보폭."
        },
        "avoid": {
            "en": "Avoid heavy studio specular gloss or stiff commercial grins that break understated natural linen ease.",
            "ko": "자연스러운 생리넨 무드를 깨뜨리는 과한 스튜디오 광택이나 경직된 포즈 회피."
        },
    },
    {
        "id": "27",
        "slug": "cobalt_lacquer",
        "title": "Cobalt Lacquer",
        "gender_presentation": "nonbinary",
        "age_band": "core_25_35",
        "frame_tag": "avant",
        "division_key": "avant",
        "casting_category": "Non-Binary High-Chroma Cover & Couture",
        "height_cm": 179,
        "mst_range": [9, 10],
        "stops": ["#070B1E", "#132B7A", "#2B5CE0", "#8FB3F5", "#E8EFFA"],
        "effect_seed": "electric cobalt lacquered satin",
        "fabric_family": "lacquered_satin",
        "profile": "dark->light",
        "sample_frame": {"en": "Non-Binary Sculpted Tailored · EU 36–46 / S–M Frame", "ko": "논바이너리 테일러드 · EU 36–46 / S–M 프레임"},
        "body": "Commanding statuesque 179 cm androgynous editorial build with sharp tailored shoulder proportion",
        "skin": "MST 9–10, luminous rich-to-deepest ebony creating high-voltage jewel contrast against electric Yves-Klein cobalt",
        "face": "Razor-sharp sculpted cheekbones, closely shaved buzz cut, intense calm dark eyes, bare skin with controlled glass-satin cheek highlight",
        "texture_translation": "Electric cobalt-blue lacquered satin peak-lapel blazer layered over midnight-navy mock-neck, tailored navy trousers, and glossy black square-toe boots",
        "lighting_hmu": {
            "en": "5400K high-precision parabolic key + subtle warm neutral bounce (MST 9–10 ash-prevention safeguard) paired with flagged midnight-to-cobalt radial backdrop spot.",
            "ko": "MST 9–10 회색 백탁 방지용 웜 뉴트럴 바운스를 동반한 5400K 파라볼릭 키 + 코발트 라디얼 배경 스포트."
        },
        "movement": {
            "en": "Direct magnetic cover poise with razor-clean vertical stance and commanding stillness.",
            "ko": "강렬한 코발트 실루엣을 중심에 세우는 정면 커버 포즈와 압도적 정지감."
        },
        "avoid": {
            "en": "Avoid uncontrolled blue spill onto skin shadows or cool white front bounce that turns MST 9–10 cool-ashy.",
            "ko": "피부 암부에 파란 누광이 번지거나 MST 9–10이 차갑게 바래는 화이트 전면 바운스 회피."
        },
    },
    {
        "id": "28",
        "slug": "celadon_mist",
        "title": "Celadon Mist",
        "gender_presentation": "menswear",
        "age_band": "emerging_18_25",
        "frame_tag": "runway",
        "division_key": "runway",
        "casting_category": "Menswear Minimalist Luxury (Seoul Atelier)",
        "height_cm": 186,
        "mst_range": [3, 4],
        "stops": ["#1B2623", "#455C55", "#839B91", "#C1CFC7", "#EAEEEA"],
        "effect_seed": "celadon matte wool gabardine",
        "fabric_family": "matte_wool",
        "profile": "dark->light",
        "sample_frame": {"en": "Menswear Linear Emerging · EU 46–48 / US 36–38 / KR 95–100", "ko": "남성 리니어 뉴페이스 · EU 46–48 / US 36–38 / KR 95–100"},
        "body": "Elongated linear 186 cm emerging menswear runway build with clean narrow collarbones and fluid coat drape",
        "skin": "MST 3–4, clear neutral-warm East Asian ivory in refined natural semi-matte finish",
        "face": "Refined sculpted jawline, calm monolid almond eyes, straight natural brows, neat softly parted ink-black hair",
        "texture_translation": "Architectural celadon jade-gray matte wool gabardine overcoat over sage-stone ribbed mock-neck knit, wide deep-pine wool trousers, and matte black derbies",
        "lighting_hmu": {
            "en": "5600K diffused north-window architectural skylight with subtle low-angle floor shadow stripe; minimal transparent matte skin prep.",
            "ko": "은은한 바닥 사선 빛을 남기는 5600K 북창 디퓨전 스카이라이트; 투명한 내추럴 세미매트 피부 프렙."
        },
        "movement": {
            "en": "Calm minimalist lookbook poise with hands tucked cleanly into wide trouser pockets and composed direct gaze.",
            "ko": "와이드 트라우저 포켓에 자연스럽게 손을 넣은 미니멀 룩북 스탠스와 절제된 시선."
        },
        "avoid": {
            "en": "Avoid warm orange gels or glossy bronzer that disrupt muted Goryeo-celadon chroma restraint.",
            "ko": "차분한 고려청자 톤의 절제미를 깨는 웜 오렌지 젤이나 광택 브론저 회피."
        },
    },
    {
        "id": "29",
        "slug": "oxblood_velvet",
        "title": "Oxblood Velvet",
        "gender_presentation": "nonbinary",
        "age_band": "core_25_35",
        "frame_tag": "curve",
        "division_key": "avant",
        "casting_category": "Non-Binary Sculptural Curve Couture",
        "height_cm": 177,
        "mst_range": [4, 5],
        "stops": ["#1A080C", "#4F1420", "#8C2837", "#C97B80", "#EDD7D4"],
        "effect_seed": "crushed oxblood silk velvet",
        "fabric_family": "heavy_boucle",
        "profile": "dark->light",
        "sample_frame": {"en": "Non-Binary Sculptural Curve · EU 42–50 / L–XL Frame", "ko": "논바이너리 커브 꾸뛰르 · EU 42–50 / L–XL 프레임"},
        "body": "Broad sculptural curvilinear L–XL 177 cm couture frame giving opulent crushed silk velvet and long tie-neck silk commanding drape",
        "skin": "MST 4–5, warm golden-olive in velvety satin finish bridging deep oxblood and dusty blush seamlessly",
        "face": "Expressive androgynous Latinx / Mediterranean bone structure, strong natural brows, deep hazel-brown eyes, rose-oxblood stained lips, swept dark mahogany waves",
        "texture_translation": "Opulent draped oxblood crushed silk velvet long structured coat over dusty-blush elongated tie-neck silk shirt, wide oxblood wool trousers, and matte black heeled boots",
        "lighting_hmu": {
            "en": "5:1 directional Rembrandt key (4800K) grazing crushed velvet pile to reveal rich burgundy highlights against shadow folds.",
            "ko": "크러시드 벨벳의 기모결에서 깊은 버건디 하이라이트를 끌어내는 5:1 디렉셔널 렘브란트 키(4800K)."
        },
        "movement": {
            "en": "Slow dramatic couture presence letting silk ribbon panels and heavy velvet lapels frame the center line.",
            "ko": "실크 타이와 묵직한 벨벳 라펠이 중심축을 감싸도록 연출하는 느리고 극적인 꾸뛰르 포즈."
        },
        "avoid": {
            "en": "Avoid flat frontal flash that turns crushed velvet pile into featureless matte black.",
            "ko": "크러시드 벨벳의 입체 광택을 평면 검정으로 죽이는 정면 플랫 플래시 회피."
        },
    },
    {
        "id": "30",
        "slug": "saffron_linen",
        "title": "Saffron Linen",
        "gender_presentation": "womenswear",
        "age_band": "mature_40_60",
        "frame_tag": "mature",
        "division_key": "resort",
        "casting_category": "Mature Heritage Luxury & Resort (52–60)",
        "height_cm": 173,
        "mst_range": [8, 8],
        "stops": ["#211509", "#6B4311", "#C78A1E", "#E8C164", "#F7E8C3"],
        "effect_seed": "pleated burnished saffron raw linen",
        "fabric_family": "woven_linen",
        "profile": "dark->light",
        "sample_frame": {"en": "Mature Resort Luxury · EU 38–40 / US 6–8 / KR 66", "ko": "머추어 리조트 럭셔리 · EU 38–40 / US 6–8 / KR 66"},
        "body": "Regal poised mature 173 cm campaign build carrying pleated ombre raw silk-linen and flowing wide espresso silk trousers with grace",
        "skin": "MST 8, rich luminous warm espresso-umber with authentic natural expression lines and radiant golden-satin warmth",
        "face": "Dignified radiant features aged 54–59, sculpted salt-and-pepper natural crown twists, serene warm dark eyes, satin bronze-rose lips, minimal sculptural gold hoops",
        "texture_translation": "Architectural burnished-saffron-to-ivory pleated raw silk-linen tunic coat over deep espresso draped silk top, flowing wide espresso trousers, and bronze-tan flat leather sandals",
        "lighting_hmu": {
            "en": "3800K golden-hour directional key + warm champagne reflector bounce celebrating MST 8 golden luminosity and authentic mature texture (zero ash cast).",
            "ko": "MST 8의 따뜻한 골든 광채와 자연스러운 시니어 피부결을 살리는 3800K 골든아워 키 + 웜 샴페인 반사판(백탁 방지)."
        },
        "movement": {
            "en": "Warm regal campaign presence with effortless upright poise and serene natural eye engagement.",
            "ko": "품격 있는 리조트 럭셔리 캠페인에 어울리는 당당하고 온화한 시선과 자연스러운 직립 포즈."
        },
        "avoid": {
            "en": "Avoid cool white fill lights or heavy matte powders that dull MST 8 radiance against burnished saffron gold.",
            "ko": "사프란 골드 옆에서 MST 8 피부의 빛을 죽이는 차가운 화이트 필과 두꺼운 매트 파우더 회피."
        },
    },
]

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
            "age_band": "core_25_35",
            "frame_tag": "curve" if mid == "16" else ("petite" if mid == "14" else meta["division_key"]),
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

    for ex in EXPANSION_10:
        eid = ex["id"]
        stop_labs = [hex_to_lab(h) for h in ex["stops"]]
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
            "profile": ex["profile"],
        }
        archetypes.append({
            "id": eid,
            "slug": ex["slug"],
            "title": ex["title"],
            "pack": "atelier-expansion-10",
            "gender_presentation": ex["gender_presentation"],
            "age_band": ex["age_band"],
            "frame_tag": ex["frame_tag"],
            "division_key": ex["division_key"],
            "casting_category": ex["casting_category"],
            "height_cm": ex["height_cm"],
            "height_imperial": cm_to_ft_in(ex["height_cm"]),
            "sample_frame": ex["sample_frame"],
            "mst_range": ex["mst_range"],
            "stops": ex["stops"],
            "effect_seed": ex["effect_seed"],
            "fabric_family": ex["fabric_family"],
            "cielab": computed_cielab,
            "body": ex["body"],
            "skin": ex["skin"],
            "face": ex["face"],
            "texture_translation": ex["texture_translation"],
            "lighting_hmu": ex["lighting_hmu"],
            "movement": ex["movement"],
            "avoid": ex["avoid"],
            "portrait_img": f"assets/atlas/portraits/{eid}_{ex['slug']}.jpg",
            "fullbody_img": f"assets/atlas/fullbody/{eid}_{ex['slug']}_full.jpg",
        })

    # Verify complete MST 1-10 coverage across the 30-archetype atlas
    covered_mst = set()
    for a in archetypes:
        for lv in range(a["mst_range"][0], a["mst_range"][1] + 1):
            covered_mst.add(lv)
    assert covered_mst == set(range(1, 11)), f"Incomplete MST 1-10 coverage: {sorted(covered_mst)}"

    atlas = {
        "schema_version": "2.1.0",
        "project": "Chroma Casting Atelier",
        "packs": ["seed-womenswear-20", "atelier-expansion-10"],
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
    print(f"Wrote {OUT_ATLAS} ({len(archetypes)} archetypes, MST coverage: {sorted(covered_mst)}, {len(REFERENCES)} refs)")


if __name__ == "__main__":
    main()
