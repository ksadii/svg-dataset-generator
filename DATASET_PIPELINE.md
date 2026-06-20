# SVG Frontier Model — Pipeline Datasetu (instrukcja krok po kroku)

**Cel:** zbudować dataset treningowy do fine-tuningu Qwen2.5-Coder-3B-Instruct pod generowanie ikon SVG.
**Zakres:** WYŁĄCZNIE ikony SVG, styl line/filled/duotone/multicolor, siatka 24×24, język EN.
**Sprzęt:** Windows (native), RTX 3070 (do ewaluacji i fine-tuningu), 5 TB dysku.
**Nauczyciel (opis ikon):** Kimi K2.6 via NVIDIA NIM (build.nvidia.com).

---

## 0. Źródła danych

### 0.1 Tier 1 — Najwyższa jakość (natywna siatka 24×24, spójny styl)

| # | Zestaw | Licencja | ~Ikon | Styl | GitHub / Źródło |
|---|--------|----------|-------|------|-----------------|
| 1 | Lucide ✅ | ISC | 1 800 | line | `lucide-icons/lucide` |
| 2 | Heroicons ✅ | MIT | 600 | line + filled | `tailwindlabs/heroicons` |
| 3 | Tabler Icons ✅ | MIT | 5 500 | line + filled | `tabler/tabler-icons` |
| 4 | Phosphor Icons ✅ | MIT | 9 000 | line + filled + duotone (6 wag) | `phosphor-icons/core` |
| 5 | Remix Icon ✅ | Apache 2.0 | 2 800 | line + filled | `Remix-Design/RemixIcon` |
| 6 | Bootstrap Icons ✅ | MIT | 2 000 | line + filled | `twbs/icons` |
| 7 | Iconoir ✅ | MIT | 1 600 | line (24×24, stroke 1.5) | `iconoir-icons/iconoir` |
| 8 | MingCute Icons ✅ | Apache 2.0 | 3 300 | line + filled (24×24) | `nicepkg/mingcute-icons` → `Richard9394/MingCute` |
| 9 | Solar Icons ✅ | ISC | 7 400 | 6 stylów: linear, bold, outline, duotone, line-duotone, broken | via Iconify `solar:*` |
| 10 | Mage Icons ✅ | Apache 2.0 | 1 000 | line + filled (24×24, stroke 1.5) | `nicedoc/mage-icons` |

**Subtotal Tier 1:** ~35 000 ikon (unikalne koncepty ×style).

### 0.2 Tier 2 — Wysoka jakość (design systemy, duże korporacje)

| # | Zestaw | Licencja | ~Ikon | Styl | GitHub / Źródło |
|---|--------|----------|-------|------|-----------------|
| 11 | Material Symbols ✅ (Google) | Apache 2.0 | 2 500 × 5 stylów = ~12 500 SVG | outlined, rounded, sharp, filled, two-tone | `google/material-design-icons` + fonts.google.com/icons |
| 12 | Material Design Icons ✅ (Pictogrammers/MDI) | Apache 2.0 | 7 200 | filled (24×24 path) | `Templarian/MaterialDesign` (Pictogrammers) |
| 13 | Fluent UI ✅ System Icons (Microsoft) | MIT | 4 500 × 2 style = ~9 000 SVG | regular + filled (rozmiary 16–48) | `microsoft/fluentui-system-icons` |
| 14 | Carbon Icons ✅ (IBM) | Apache 2.0 | 2 000 | line (rozmiary 16,20,24,32) | `carbon-design-system/carbon` → `@carbon/icons` |
| 15 | Ant Design Icons ✅ | MIT | 800 | line + filled + two-tone | `ant-design/ant-design-icons` |
| 16 | IconPark ✅ (ByteDance) | Apache 2.0 | 2 650 × 4 tematy = ~10 600 SVG | outline, filled, two-tone, multi-color (siatka 48×48 → renorm) | `bytedance/IconPark` |
| 17 | Octicons ✅ (GitHub) | MIT | 720 | line (16×24) | `primer/octicons` |

**Subtotal Tier 2:** ~42 800 SVG (przed deduplikacją cross-set).

### 0.3 Tier 3 — Dobre zestawy średniej wielkości

| # | Zestaw | Licencja | ~Ikon | Styl | GitHub / Źródło |
|---|--------|----------|-------|------|-----------------|
| 18 | Feather Icons ✅ | MIT | 280 | line (24×24, stroke 2) | `feathericons/feather` |
| 19 | Ionicons ✅ | MIT | 1 300 | line + filled | `ionic-team/ionicons` |
| 20 | Font Awesome ✅ (free) | CC BY 4.0 / OFL | 2 000 | solid + regular | `FortAwesome/Font-Awesome` (free subset) |
| 21 | Eva Icons ✅ | MIT | 480 | line + filled (24×24) | `akveo/eva-icons` |
| 22 | Boxicons ✅ | MIT/CC 4.0 | 1 600 | line + filled + logos | `atisawd/boxicons` |
| 23 | css.gg ✅ | MIT | 700 | line (24×24) | `nicedoc/css.gg` → `astrit/css.gg` |
| 24 | Unicons ✅ | Apache 2.0 | 1 500 | line + solid + thin | `Iconscout/unicons` |
| 25 | Akar Icons ✅ | MIT | 400 | line (24×24, stroke 2) | `artcoholic/akar-icons` |
| 26 | Teenyicons ✅ | MIT | 1 200 | line + solid (15×15 → renorm) | `teenyicons/teenyicons` |
| 27 | Pepicons ✅ | CC BY 4.0 | 1 275 | pop + print | `CyCraft/pepicons` |
| 28 | Flowbite Icons ✅ | MIT | 750 | solid + outline | `themesberg/flowbite-icons` |
| 29 | Jam Icons ✅ | MIT | 940 | line + filled | `michaelampr/jam` |
| 30 | Majesticons ✅ | MIT | 760 | line + solid (24×24) | `halfmage/majesticons` |
| 31 | Radix Icons ✅ | MIT | 320 | line (15×15 → renorm) | `radix-ui/icons` |
| 32 | Circum Icons ✅ | MPL 2.0 | 288 | line (24×24) | `nicedoc/circum-icons` → `Klarr-Agency/Circum-Icons` |
| 33 | Gridicons ✅ (WordPress) | GPL 2.0 | 200 | line (24×24) | `Automattic/gridicons` |
| 34 | MynaUI Icons ✅ | MIT | 1 180 | line + solid (24×24) | `nicedoc/mynaui-icons` → `praveenjuge/mynaui-icons` |
| 36 | Hugeicons ✅ (free) | MIT | 4 500 | line + filled + duotone (free subset) | `hugeicons/hugeicons-static` |
| 37 | Streamline ✅ (free/Core) | CC BY 4.0 | 4 000 | line (free core) | streamlinehq.com (free download) |
| 38 | LineIcons ✅ (free) | MIT (basic) | 4 000 | line (free subset) | `nicedoc/lineicons` → lineicons.com |
| 40 | Game Icons ✅ | CC BY 3.0 | 4 180 | solid (rozbudowane ikony gier/RPG) | `game-icons/icons` |
| 42 | Line Awesome ✅ | MIT | 1 500 | line (alternatywa dla FontAwesome) | `icons8/line-awesome` |
| 47 | TDesign Icons ✅ | MIT | 1 000+ | Tencent design system | `Tencent/tdesign-icons` |

**Subtotal Tier 3:** ~63 553 ikon.

### 0.4 Tier 4 — Dodatkowe zestawy ikon (mniejsze, ale jakościowe)

| # | Zestaw | Licencja | ~Ikon | Styl | GitHub / Źródło |
|---|--------|----------|-------|------|-----------------|
| 51 | CoreUI Icons ✅ | CC BY 4.0 | 1 500 | line + filled + brand | `coreui/coreui-icons` |
| 52 | Healthicons ✅ | CC0 1.0 | 1 000+ | line + filled (48×48 → renorm) | `resolvetosavelives/healthicons` |
| 53 | Basil Icons ✅ | CC BY 4.0 | 493 | line + solid (24×24) | via Iconify `basil:*` |
| 54 | Pixelarticons ✅ | MIT | 480 | pixel-art style (24×24) | `halfmage/pixelarticons` |
| 55 | Typicons ✅ | CC BY-SA 3.0 | 336 | line (24×24) | `stephenhutchings/typicons.font` |
| 56 | Mono Icons ✅ | MIT | 180 | line (24×24) | `mono-company/mono-icons` |
| 57 | Dripicons ✅ | CC BY-SA 4.0 | 200 | line | via Iconify `dripicons:*` |
| 58 | IcoMoon Free ✅ | GPL / CC BY 4.0 | 490 | line + filled | `Keyamoon/IcoMoon-Free` |
| 60 | Subway Icons ✅ | MIT | 306 | line (16×16 → renorm) | `mariuszostrowski/subway` |
| 61 | Clarity Icons ✅ (VMware) | MIT | 200+ | line + solid | `vmware/clarity` → `vmware-clarity/core` |
| 62 | Lets Icons ✅ | CC BY 4.0 | 720 | line + filled (24×24) | via Iconify `lets-icons:*` |
| 63 | PrimeIcons ✅ | MIT | 250 | web components | `primefaces/primeicons` |
| 65 | Vaadin Icons ✅ | Apache 2.0 | 636 | line | `vaadin/web-components` |
| 66 | Grommet Icons ✅ | Apache 2.0 | 636 | line | `grommet/grommet-icons` |
| 67 | Weather Icons ✅ | SIL OFL / MIT | 215 | weather specific | `erikflowers/weather-icons` |
| 70 | Foundation Icons ✅ | MIT | 283 | UI | `zurb/foundation-icon-fonts` |
| 72 | WeUI Icons ✅ | MIT | 150 | UI | `weui/weui-icon` |
| 73 | Element Plus Icons ✅ | MIT | 300+ | Vue framework | `element-plus/element-plus-icons` |
| 74 | Pajamas Icons ✅ | MIT | 300+ | GitLab | `gitlabhq/gitlab-svgs` |
| 77 | Maki Icons ✅ | BSD | 300 | Mapbox POI | `mapbox/maki` |
| 80 | Entypo ✅ | CC-BY-SA | 400 | UI | `danielbruce/entypo` |
| 83 | Zondicons ✅ | MIT | 200+ | UI | `zondicons` |
| 84 | Bytesize ✅ | MIT | 101 | UI | `danklammer/bytesize-icons` |

**Subtotal Tier 4:** ~13 076 ikon.

### 0.5 Strategia Iconify — hurtowe pobieranie 295k+ ikon

Iconify agreguje **295 000+ ikon z 212 zestawów** (w tym większość z powyższych tabel).
Jest to **najszybsza droga do pobrania wszystkiego jednym poleceniem**:

```cmd
npm init -y
npm install @iconify/json @iconify/tools
```

Skrypt eksportu (`export-all-svg.mjs`):
```javascript
import { readFile } from 'node:fs/promises';
import { downloadNPMPackage, IconSet, exportToDirectory } from '@iconify/tools';

const cacheDir = 'cache';
const outDir = 'svg-raw';

const downloaded = await downloadNPMPackage({ package: '@iconify/json', target: cacheDir });
const list = JSON.parse(await readFile(downloaded.contentsDir + '/collections.json', 'utf8'));
const prefixes = Object.keys(list);

for (const prefix of prefixes) {
    const data = JSON.parse(await readFile(downloaded.contentsDir + '/json/' + prefix + '.json', 'utf8'));
    const iconSet = new IconSet(data);
    await exportToDirectory(iconSet, { target: `${outDir}/${prefix}` });
    console.log(`${prefix}: ${iconSet.count()} icons exported`);
}
```

> **Uwaga:** Iconify zawiera duplikaty cross-set (np. ta sama ikona „home" z Lucide, Heroicons i Material). Deduplikacja w Etapie 2 (sha256 + phash) usunie je automatycznie.
> Iconify zawiera też zestawy **spoza** naszych tabel — dodatkowe ikony niszowe, które przejdą przez filtry jakościowe.

### 0.6 Podsumowanie i szacunki

| Źródło | Surowych SVG | Po filtrach (szacunek) |
|--------|-------------|----------------------|
| Tier 1 (natywna jakość) | ~35 000 | ~30 000 (90% przejdzie) |
| Tier 2 (design systemy) | ~42 800 | ~32 000 (75% — renormalizacja rozmiarów) |
| Tier 3 (średnie + ogromne) | ~59 500 | ~41 000 (70%) |
| Tier 4 (dodatkowe jakościowe) | ~12 200 | ~8 500 (70%) |
| Dodatkowe z Iconify (nielistowane powyżej) | ~145 000 | ~45 000 (30% — odrzut duplikatów i nie-UI) |
| **Łącznie (tylko ikony)** | **134 340** | **131 250 unikalnych i przefiltrowanych (Faktyczny wynik Etapu 2)** |

**Realna liczba do pipeline'u:** ~131 250 ikon — wyłącznie dedykowane zestawy ikon, zero ogólnych SVG, zero ilustracji, zero logotypów.

**Priorytet pobierania:**
1. **Iconify bulk** (§0.5) — dostarcza Tier 1–4 + dodatkowe zestawy jednym poleceniem (~295k surowych, ~80k po filtrach)
2. **Ręczne pobranie brakujących** — Healthicons, Hugeicons-static, Streamline free (jeśli nie ma w Iconify)
3. **SVG Repo** — NIE pobierać (ogólne SVG, ryzyko zanieczyszczenia datasetu)

---

## 1. Środowisko

### 1.1 Pakiety
```cmd
pip install lxml resvg-py Pillow tqdm aiohttp httpx orjson imagehash tenacity openai
pip install transformers accelerate
npm install -g svgo
```

### 1.2 Klucze API NVIDIA NIM
- Utwórz 5 kont na build.nvidia.com.
- Na każdym wygeneruj klucz API.
- Zapisz wszystkie 5 kluczy w pliku `keys.txt` (jeden klucz na linię).

---

## 2. Etap 1 — Filtrowanie i deduplikacja (CPU, 16 wątków)

Uruchom `multiprocessing.Pool(16)`.

### 2.1 Filtry (kolejność od najtańszego)
1. Well-formed XML — `lxml.etree.fromstring`. Błąd → odrzut.
2. Rozmiar: 50 ≤ znaków SVG ≤ 8 000.
3. `viewBox "0 0 W H"` gdzie W == H i W ∈ {16, 20, 24, 32, 48, 64, 128, 256, 512} → renormalizuj do 24×24 (przelicz współrzędne ścieżek matematycznie przez `scale = 24/W`, przelicz `stroke-width *= scale`). W ≠ H → odrzut (niekwadratowe). Brak viewBox → odrzut. viewBox z min-x/min-y ≠ 0 → przesuń (translate) + renormalizuj.
4. Liczba prymitywów ≤ 30.
5. Brak `<filter>`, `<image href="data:...">`. Brak `<linearGradient>`, `<radialGradient>` — wyjątek: styl `multicolor` lub `duotone`. Brak `<mask>` — wyjątek: styl `duotone` (max 1 maska dozwolona). `<clipPath>` dozwolony (max 2 definicje).
6. Brak `<text>` (chyba że zamieniony na ścieżki).
7. Usuń `<script>`, `<metadata>`, `<style>` (zamień na inline attributes), `<defs>` bez referencji, `inkscape:`, `sodipodi:`, komentarze.
8. Standaryzacja SVGO: `svgo --multipass --config svgo.config.js` (floatPrecision: 3, transformPrecision: 5). Użyj `convertTransform` do wyeliminowania `<g transform>` i wpisania przeskalowanych współrzędnych bezpośrednio do ścieżek.
9. Snap współrzędnych do wielokrotności 0,5 **tylko** dla endpointów (M, L, H, V). Współrzędne krzywych Béziera (C, S, Q, A) — zostaw z precyzją SVGO (3 decimal). Zapamiętaj dominantny `stroke-width` (1,5 lub 2 px) jako atrybut stylu.

### 2.2 Etykieta stylu
Przypisz `style_family` na podstawie źródła + heurystyk:
- `line` (stroke bez fill, lub fill="none")
- `filled` (fill bez stroke, lub stroke="none")
- `duotone` (dokładnie dwa kolory fill/opacity, lub maska z dwoma warstwami)
- `multicolor` (≥3 różnych kolorów fill)

### 2.3 Deduplikacja (kolejność od najtańszego)
1. Dokładna: `sha256` po SVGO + normalizacji białych znaków → odrzuć duplikaty.
2. Near-dup: **przenieś do Etapu 2** (wymaga renderu PNG) — zob. §4.
3. Semantyczna: pogrupuj ikony wg CLIP embedding (cosine similarity > 0,92 w przestrzeni CLIP ViT-B/32). W klastrze zachowaj max 1 ikonę per styl. Tie-break: niższy path count → preferowany.

### 2.4 Checkpoint
Co 10 000 ikon zapisz `checkpoints/stage1.parquet`:
`(source, style_family, sha256, kept_bool, reject_reason)`.

---

## 4. Etap 2 — Rasteryzacja (`resvg`)

Narzędzie: `resvg-py`, ~300 renderów/s na 16 wątkach.

Dla każdej zdeduplikowanej ikony:
1. Renderuj PNG 512×512 (białe tło).
2. Renderuj wariant przezroczysty.
3. Renderuj 256×256 → test skalowalności. PSNR(256,512) drastycznie niskie → flaguj.
4. **Near-dup (phash):** zrenderuj miniaturę 32×32, policz `phash`. Różnica ≤ 5 bitów → traktuj jako duplikat, zostaw ten z czystszym kodem (niższy path count). Użyj BK-Tree do efektywnego wyszukiwania.

Czas: ~150k ikon w ~8 min. Checkpoint co 10 000 do `checkpoints/stage2.parquet`:
`(sha256, phash, render_path, psnr_256vs512, flagged_bool)`.

---

## 5. Etap 3 — Opis ikon (Kimi K2.6 via NVIDIA NIM)

### 5.1 Architektura klienta

**(a) Rotacja kluczy — sliding window RPM.**
```
dla każdego z 5 kluczy: okno czasowe 60 s z licznikiem zapytań
algorytm wyboru:
  wybierz klucz z min(licznik_60s)
  jeśli min < 35 → wyślij, inkrementuj licznik
  jeśli wszystkie ≥ 35 → poczekaj do końca najbliższego okna
```
Retry 429: exponential backoff 2s → 4s → 8s → 16s → 32s + przełączenie klucza, max 5 prób.

**(b) Batching N=4 ikon w 1 request (domyślnie).**
- 1 request = 4 ikony + ich kody SVG → model zwraca tablicę 4 opisów.
- Format odpowiedzi: `[{"sha":"a",...}, ...]` z identyfikatorem `sha` w każdym elemencie.
- Walidacja per-element: zpsuty element → retry solo (N=1).
- Jeśli error rate < 5% przez 1 000 batchów → zwiększ do N=6. Nigdy N > 6 na free tier.
- Jeśli >15% batchów zpsute przy N=4 → obniż do N=2.

**(c) Asynchroniczne wywołania.** 5 korutyn `httpx.AsyncClient` (jedna na klucz).

**(d) Warstwa transportowa.**
- HTTP keep-alive: jedna sesja na korutynę, ponowne użycie połączeń TCP.
- `base64` cache: koduj każdy PNG do base64 RAZ, trzymaj w pamięci.
- `orjson` do parsowania odpowiedzi.
- PNG 512×512 → JPEG quality 85 przed base64 (3× mniejszy payload).

### 5.2 Przepustowość
```
RPM łączny = 5 × 40 = 200
Ikony/min  = 200 × 4 = 800
Czas API   = 150 000 ÷ 800 ≈ 3,1 h
```

| Klucze | N | Ikony/min | Czas API (150k) |
|---|---|---|---|
| 5  | 4 | 800 | ~3,1 h |
| 5  | 6 | 1 200 | ~2,1 h |
| 8  | 4 | 1 280 | ~2,0 h |
| 8  | 6 | 1 920 | ~1,3 h |

### 5.3 Prompt (Poziom 1 — batch, N=4, `max_tokens=2500`, temperatura 0,3)
```
You are a UI icon expert. You receive a BATCH of N icons. For each, you get:
- an image (render), and its SVG code, and its `sha` identifier.
Return ONLY a JSON array (length N). Each element:
{
  "sha": "<the identifier given>",
  "semantic_category": "<navigation | action | content | communication | status |
                         user | commerce | controls | system | time | nature |
                         transport | editing | audio | security | media | other>",
  "style_family": "<line | filled | duotone | multicolor>",
  "user_prompt_en": "<one-sentence task IN ENGLISH: which icon + style + stroke width
                     + palette + grid size>",
  "composition": "<2-3 sentences IN ENGLISH: base shapes, proportions, layout on 24×24 grid>",
  "thought": "<step-by-step IN ENGLISH: why these path/rect/circle, how coordinates are built,
              why this stroke-width/linecap/linejoin, pixel snapping rationale>"
}
Process every icon independently and thoroughly. Do not merge or skip any.
```

### 5.4 Retry (Poziom 2 i 3)
- **Poziom 2** (N=1, `max_tokens=800`, temp 0,3): dla ikon z płytkim `thought` (<60 znaków), błędnym JSON, lub pominiętych w batchu.
- **Poziom 3** (N=1, `max_tokens=800`, temp 0,6): gdy Poziom 2 zwróci błędny JSON.

### 5.5 Walidacja odpowiedzi
- Parsuj tablicę JSON.
- Sprawdź długość == N.
- Sprawdź każde `sha` pasuje do wejścia.
- Odrzuć pojedyncze zpsute elementy (nie cały batch).

### 5.6 Checkpoint
Co 5 000 opisanych ikon dopisz do `checkpoints/stage3.parquet`:
`(sha256, semantic_category, style_family, user_prompt_en, composition, thought, model_version, prompt_level, ts)`.

---

## 6. Etap 4 — Pary outline ↔ filled

Dla konceptów w wielu stylach (np. „home" line + filled):
- **Zadanie A (generowanie):** prompt → SVG.
- **Zadanie B (konwersja stylu):** „przekształć tę ikonę line w wypełnioną" + SVG_line → SVG_filled (przez Kimi K2.6).
- **Zadanie C (konwersja wsteczna):** odwrotnie.

Dla ikon w jednym stylu: wygeneruj drugi wariant algorytmicznie (line→filled: zamknij ścieżki stroke na fill) lub przez Kimi K2.6 („przepisz tę ikonę line jako filled" + render PNG).

**Budżet API:** Konwersja stylu dla max 30 000 ikon (te, które mają tylko 1 styl).
Szacowany koszt: ~30 000 ÷ 4 (batch) ÷ 200 RPM = ~37 min na 5 kluczach.

Niezgadzające się warianty odrzuć w Etapie 5 (CLIP score między konceptami < 0,30 → odrzut).

---

## 7. Etap 5 — Weryfikacja par

### 7.1 Walidacja formatu (krytyczna)
Sprawdź regexem KAŻDĄ parę. Odrzuć jeśli odpowiedź asystenta nie pasuje do:
```
<think>...</think>\s*```svg\s*<svg[\s\S]*?</svg>\s*```
```
Wymogi SVG w odpowiedzi:
- dokładnie jeden element `<svg>`,
- `viewBox="0 0 24 24"`,
- `stroke="currentColor"` i `stroke-width="..."` u góry `<svg>`,
- brak inline `<style>`, brak `transform` na root, brak `<g>` z ukrytym obrysem.

### 7.2 Weryfikacja wizyjna
1. SSIM między PNG_A a renderem referencyjnym → <0,92 odrzuć.
2. CLIP score między `user_prompt_en` a PNG_A → odrzuć jeśli score < percentyl_10 w danej kategorii semantycznej (wylicz empirycznie na pierwszych 10 000 ikon; typowo ~0,22–0,28, absolutne minimum 0,24).
3. Dla par outline↔filled: CLIP score między PNG_line a PNG_filled → <0,30 odrzuć.

Krzyżowa weryfikacja (1% losowych, ~1 500 ikon): niezależny opis od drugiego modelu → porównaj z `thought` → sprzeczności → `manual_review/`.

### 7.3 Filtrowanie jakościowe
Odrzuć jeśli:
- `user_prompt_en` < 8 znaków,
- `thought` < 50 znaków,
- `semantic_category`/`style_family` spoza listy,
- `user_prompt_en` powtarza się u >50 próbek.

### 7.4 Checkpoint
`checkpoints/stage5.parquet`: `(sha256, verified_bool, format_ok, reject_reason)`.

---

## 8. Etap 6 — Balansowanie

### 8.1 Kwoty per kategoria semantyczna
| Kategoria | Udział |
|---|---|
| navigation | 12% |
| action | 14% |
| content / media | 10% |
| communication | 8% |
| status | 8% |
| user / people | 7% |
| commerce | 7% |
| controls | 7% |
| system / hardware | 7% |
| nature / weather | 5% |
| editing / design | 5% |
| security / audio / time / transport / other | reszta po równo |

### 8.2 Balans stylów
- line: 50%
- filled: 35%
- duotone: 10%
- multicolor: 5%

### 8.3 Podział
- Train: 95%
- Validation: 3%
- Test: 2%

Stratyfikowane po (kategoria semantyczna × styl × źródło).

### 8.4 Format — ShareGPT
Jedna próbka treningowa na ikonę (EN prompt → SVG).

> **Uwaga:** Format `from` zależy od narzędzia fine-tuningu.
> Unsloth akceptuje `"user"`/`"assistant"`. LLaMA-Factory domyślnie oczekuje `"human"`/`"gpt"`.
> Poniżej użyto formatu Unsloth (user/assistant). Dostosuj do wybranego narzędzia.

```json
{
  "conversations": [
    {"from": "system", "value": "You are an SVG icon designer. First reason about the construction on a 24×24 grid, then provide the code. Response ALWAYS: a <think> tag with reasoning, then a ```svg block with a single <svg> element. Use stroke=\"currentColor\" and stroke-width at the top of <svg>."},
    {"from": "user",   "value": "Create a house icon, line style, stroke width 2px, size 24×24."},
    {"from": "assistant", "value": "<think>\nviewBox 0 0 24 24. Roof: triangle M3 11 L12 3 L21 11. Body: rectangle M5 11 V21 H19 V11. stroke-width=2, linecap/linejoin round, no fill.\n</think>\n\n```svg\n<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n  <path d=\"M3 11 L12 3 L21 11\"/>\n  <path d=\"M5 11 V21 H19 V11\"/>\n</svg>\n```"}
  ],
  "semantic_category": "navigation",
  "style_family": "line",
  "source": "lucide",
  "sha256": "..."
}
```

### 8.5 Tokenizacja — kontrola
Odrzuć pary: `total_tokens > 1024` lub `assistant_tokens < 100`.

> **Uzasadnienie:** Nie używaj ratio `svg_tokens/total_tokens` — blok `<think>` celowo
> wydłuża odpowiedź asystenta i to nie jest "bloat". Filtr `assistant_tokens < 100` wyłapuje
> puste/zbyt krótkie odpowiedzi bez karania za rozbudowane rozumowanie.

---

## 9. Etap 7 — Audyt i Ewaluacja

### 9.1 Audyt datasetu
1. Smoke test: 1 000 próbek → trening startuje bez błędów.
2. Histogram długości (tokeny).
3. Leak test: żadna próbka testowa w train (porównanie sha256).
4. Wizualna inspekcja 50 losowych: PNG vs SVG w przeglądarce.
5. `manifest.json`: hashe plików, wersje modeli, data.

### 9.2 Benchmark ewaluacyjny modelu (po fine-tuningu)
Porównaj vs bazowy Qwen2.5-Coder-3B, StarVector-8B, IconShop na stałym zbiorze 500 promptów testowych:
1. Render fidelity — PSNR/SSIM między renderem wygenerowanej ikony a referencją.
2. CLIP score (prompt ↔ wygenerowany render).
3. Rubryka designowa (model-sędzia Kimi K2.6, ocena 1–5): rozpoznawalność konceptu, spójność stylu, proporcje, czytelność w 16×16.
4. Rate of valid SVG — % wygenerowanych, które parsują się i renderują bez błędu.

---

## 10. Etap 8 — DPO / preference data

1. Wygeneruj 2 warianty SVG na ten sam prompt (temperature 0,7).
2. Wybierz lepszy wg rubryki z 9.2 (model-sędzia Kimi K2.6 lub CLIP).
3. Zbuduj dataset preferencji (chosen / rejected).
4. DPO fine-tuning na wypożyczonym GPU.

---

## 11. Kontynuacja

Następny dokument: fine-tuning (Qwen2.5-Coder-3B, hyperparametry, pipeline SFT+DPO).

---

## 12. Weryfikacja krytyczna (przed startem produkcji)

Wyślij 1 PNG ikony + prompt „describe what you see" do Kimi K2.6 na NIM:
- Model poprawnie opisuje kształty → wizja działa, ruszaj pełnym pipeline.
- Model mówi, że nie przyjmuje obrazów → przełącz na model wizyjny z katalogu NIM (kategoria Vision).
