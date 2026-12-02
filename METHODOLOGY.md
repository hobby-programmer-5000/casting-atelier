# Methodology, Epistemic Tiers & Ethical Framework

Chroma Casting Atelier separates quantitative colorimetry, peer-reviewed empirical literature, and subjective fashion studio craft into three explicit tiers so casting directors and agencies always know which claims are measured, which cite published research, and which reflect studio convention.

---

## 1. Three Epistemic Provenance Tiers

### Tier 1 — `MEASURED · CIE D65`
All sRGB HEX inputs and Canvas-extracted swatch clusters are converted deterministically to CIE 1976 $L^*a^*b^*$ under the D65 standard illuminant ($X_n = 0.95047$, $Y_n = 1.00000$, $Z_n = 1.08883$).
- **Lightness range ($\Delta L^*$):** $L_{\max} - L_{\min}$, measuring total tonal contrast.
- **Chroma ($C^*$):** $\sqrt{a^{*2} + b^{*2}}$, reported as average ($C_{\text{avg}}$) and peak ($C_{\max}$).
- **Thermal yellow-blue axis ($b^*$):** average polarity ($b_{\text{avg}}$) and total cool-to-warm span ($b_{\text{span}} = b_{\max} - b_{\min}$).
- **Individual Typology Angle ($\text{ITA}^\circ$):** $\arctan((L^* - 50) / b^*) \times (180 / \pi)$ computed on each of the 10 Monk Skin Tone shades (Del Bino & Bernerd, 2013).
- **Perceptual Color Difference ($\Delta E_{00}$):** Exact CIEDE2000 calculation between palette stops, Monk Skin Tone swatches, and seed archetypes.
- **Local Swatch Extraction:** Downsampled browser Canvas pixels are clustered strictly in perceptual CIELAB space via deterministic farthest-first initialization plus 10 iterations of Lloyd's k-means, producing reproducible 5-stop ladders with zero server transmission.

### Tier 2 — `PEER-REVIEWED · 15 DOIs`
- **Inclusive Skin Tone Representation:** Uses the official 10-shade Monk Skin Tone (MST) Scale (`#f6ede4` through `#292420`) validated for higher perceived inclusivity across diverse populations than narrower six-point phototype scales (Del Bino & Bernerd, 2013; Heldreth et al., 2024). Rather than prescribing a single skin tone per garment, the engine surfaces both a **Tonal Harmony Band** (low $\Delta E_{00}$ and aligned thermal polarity; Perrett & Sprengelmeyer, 2021) and an **Editorial Contrast Band** (strong figure-ground luminance separation; Elliot & Maier, 2014).
- **Facial Luminance Contrast:** Maps high $\Delta L^*$ or peak chroma garments toward stronger brow/eye/lip luminance contrast, and high-key narrow-range palettes toward softer facial contrast (Fink et al., 2006; Little et al., 2011; Russell, 2009).
- **Color Emotion & Crossmodal Texture Mapping:** Links value, chroma, and thermal span to emotional weight and maps coarse vs. glossy textile surfaces to skin finishes (Jonauskaite et al., 2020; Ou et al., 2004; Palmer & Schloss, 2010; Saito, 1997; Spence, 2011; Tamura et al., 1978).
- **Fashion Modeling Field Structure:** Distinguishes Runway, Editorial, Beauty, and Commercial/Lookbook casting economies and sample-fit expectations (Entwistle, 2002; Entwistle & Wissinger, 2006).

### Tier 3 — `HEURISTIC · STUDIO CRAFT`
Lighting color temperatures (Kelvin), key-to-fill contrast ratios (`2:1`–`8:1`), modifier notes, movement cues, dual-unit sizing frames (`cm / ft'in"`, `EU / US / KR`), and MST 7–10 deep-skin flashback safeguards reflect practical fashion photography and casting desk conventions. Every item in this tier is explicitly badged `HEURISTIC · STUDIO CRAFT` so creative teams treat it as a starting point to adapt on set.

---

## 2. Legal & Ethical Positioning (NY Fashion Workers Act)

The New York Fashion Workers Act (NY Labor Law Article 36, effective June 19, 2025) requires separate, conspicuous prior written consent and explicit compensation terms before creating or using an AI digital replica of a real model. Chroma Casting Atelier is built strictly as a **pre-production human-casting alignment tool**:
- Zero real-person likenesses are stored, scraped, trained on, or synthesized.
- The 30 bundled visual cards (60 studio cuts: 30 portraits + 30 head-to-toe full-body shots) combine 20 womenswear seed archetypes ported from `textured-gradient-models` — whose original 20 color-stop sequences and procedural texture names trace back to the showcase shared by Damir Sokolovsky on X (Sokolovsky, 2026) — with 10 original Phase 2 multi-division plates spanning Menswear, Non-Binary / Fluid, Mature (40–60+), Curve / Plus, and explicit Monk Skin Tone 7 and 10 representation solely to illustrate color-skin-texture interactions in moodboards.
- All user-uploaded seasonal garment swatches and agency digitals/polaroids on the **04 Casting Wall** stay strictly in local browser RAM (`0` bytes uploaded) to protect unreleased collection NDAs and talent privacy. Uploaded real-model photos are never written to `localStorage`, never serialized into exported JSON/Markdown/Email files, and never altered or morphed by AI; the Casting Wall performs read-only side-by-side CIE D65 patch sampling and option-hold tracking only.

---

## References

- Del Bino, S., & Bernerd, F. (2013). Variations in skin colour and the biological consequences of ultraviolet radiation exposure. *British Journal of Dermatology*, *169*(Suppl. 3), 33–40. https://doi.org/10.1111/bjd.12529
- Elliot, A. J., & Maier, M. A. (2014). Color psychology: Effects of perceiving color on psychological functioning in humans. *Annual Review of Psychology*, *65*(1), 95–120. https://doi.org/10.1146/annurev-psych-010213-115035
- Entwistle, J. (2002). The aesthetic economy: The production of value in the field of fashion modelling. *Journal of Consumer Culture*, *2*(3), 317–339. https://doi.org/10.1177/146954050200200302
- Entwistle, J., & Wissinger, E. (2006). Keeping up appearances: Aesthetic labour in the fashion modelling industries of London and New York. *The Sociological Review*, *54*(4), 774–794. https://doi.org/10.1111/j.1467-954X.2006.00671.x
- Fink, B., Grammer, K., & Matts, P. (2006). Visible skin color distribution plays a role in the perception of age, attractiveness, and health in female faces. *Evolution and Human Behavior*, *27*(6), 433–442. https://doi.org/10.1016/j.evolhumbehav.2006.08.007
- Heldreth, C. M., Monk, E. P., Clark, A. T., Schumann, C., Eyee, X., & Ricco, S. (2024). Which skin tone measures are the most inclusive? An investigation of skin tone measures for artificial intelligence. *ACM Journal on Responsible Computing*, *1*(1), 1–21. https://doi.org/10.1145/3632120
- Jonauskaite, D., Abu-Akel, A., Dael, N., Oberfeld, D., Abdel-Khalek, A. M., Al-Rasheed, A. S., Antonietti, J.-P., Bogushevskaya, V., Chamseddine, A., Chkonia, E., Corona, V., Fonseca-Pedrero, E., Griber, Y. A., Grimshaw, G., Hasan, A. A., Havelka, J., Hirnstein, M., Karlsson, B. S. A., Laurent, E., ... Mohr, C. (2020). Universal patterns in color-emotion associations are further shaped by linguistic and geographic proximity. *Psychological Science*, *31*(10), 1245–1260. https://doi.org/10.1177/0956797620948810
- Little, A. C., Jones, B. C., & DeBruine, L. M. (2011). Facial attractiveness: Evolutionary based research. *Philosophical Transactions of the Royal Society B: Biological Sciences*, *366*(1571), 1638–1659. https://doi.org/10.1098/rstb.2010.0404
- Ou, L., Luo, M. R., Woodcock, A., & Wright, A. (2004). A study of colour emotion and colour preference. Part I: Colour emotions for single colours. *Color Research & Application*, *29*(3), 232–240. https://doi.org/10.1002/col.20010
- Palmer, S. E., & Schloss, K. B. (2010). An ecological valence theory of human color preference. *Proceedings of the National Academy of Sciences*, *107*(19), 8877–8882. https://doi.org/10.1073/pnas.0906172107
- Perrett, D. I., & Sprengelmeyer, R. (2021). Clothing aesthetics: Consistent colour choices to match fair and tanned skin tones. *i-Perception*, *12*(6), Article 20416695211053361. https://doi.org/10.1177/20416695211053361
- Russell, R. (2009). A sex difference in facial contrast and its exaggeration by cosmetics. *Perception*, *38*(8), 1211–1219. https://doi.org/10.1068/p6331
- Saito, Y. (1997). The Japanese aesthetics of imperfection and insufficiency. *The Journal of Aesthetics and Art Criticism*, *55*(4), 377–385. https://doi.org/10.2307/430925
- Sokolovsky, D. (2026). *20 textured gradients for your next project* [X post by @heydamir, December 2]. https://x.com/heydamir/status/2127852614994075657
- Spence, C. (2011). Crossmodal correspondences: A tutorial review. *Attention, Perception, & Psychophysics*, *73*(4), 971–995. https://doi.org/10.3758/s13414-010-0073-7
- Tamura, H., Mori, S., & Yamawaki, T. (1978). Textural features corresponding to visual perception. *IEEE Transactions on Systems, Man, and Cybernetics*, *8*(6), 460–473. https://doi.org/10.1109/TSMC.1978.4309999
