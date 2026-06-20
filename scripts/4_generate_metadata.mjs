import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import fetchNode from 'node-fetch';
import { HttpsProxyAgent } from 'https-proxy-agent';

// ----------------------------------------------------
// KONFIGURACJA
// ----------------------------------------------------
const NIM_API_URL = "https://integrate.api.nvidia.com/v1/chat/completions";
// Jeśli masz dokładną nazwę modelu Kimi w NIM, wpisz ją tutaj:
const MODEL_NAME = "moonshotai/kimi-k2.6"; 

const BATCH_SIZE = 10;
const RPM_LIMIT_PER_KEY = 7; // Max 7 per key, 7*5=35, global limit ~1714ms

const RAW_DATA_DIR = path.join(process.cwd(), 'data', 'filtered');
const KEYS_FILE = path.join(process.cwd(), 'keys.txt');
const DATASET_FILE = path.join(process.cwd(), 'dataset.jsonl');

// ----------------------------------------------------
// MANAGER KLUCZY (SLIDING WINDOW)
// ----------------------------------------------------
class KeyManager {
    constructor(keys) {
        if (keys.length === 0) throw new Error("Brak kluczy API!");
        this.keys = keys.map(k => ({
            key: k,
            history: [] // Przechowuje timestampy zapytań
        }));
        this.lastGlobalRequestTime = 0;
    }

    async getAvailableKey() {
        while (true) {
            const now = Date.now();
            
            // Globalna ochrona przed burstowaniem - twardy limit odstępu 1714ms (~35 RPM max)
            const timeSinceLastGlobal = now - this.lastGlobalRequestTime;
            if (timeSinceLastGlobal < 1714) {
                await new Promise(r => setTimeout(r, 1714 - timeSinceLastGlobal));
                continue; // Sprawdź ponownie po odczekaniu globalnego opóźnienia
            }

            let bestKey = null;
            let minRequests = Infinity;

            for (const keyObj of this.keys) {
                // Usuń zapytania starsze niż 60 sekund
                keyObj.history = keyObj.history.filter(timestamp => now - timestamp < 60000);
                
                if (keyObj.history.length < RPM_LIMIT_PER_KEY) {
                    if (keyObj.history.length < minRequests) {
                        minRequests = keyObj.history.length;
                        bestKey = keyObj;
                    }
                }
            }

            if (bestKey) {
                bestKey.history.push(now);
                this.lastGlobalRequestTime = now;
                return bestKey.key;
            }

            await new Promise(r => setTimeout(r, 100)); // Czekaj aż jakiś klucz będzie dostępny
        }
    }
}

// ----------------------------------------------------
// MANAGER PROXY (ROTACJA DARMOWYCH IP)
// ----------------------------------------------------
class ProxyManager {
    constructor() {
        this.proxies = [];
    }
    
    async loadProxies() {
        console.log("Pobieranie listy darmowych proxy...");
        try {
            const res = await fetchNode("https://api.proxyscrape.com/v2/?request=displayproxies&protocol=http&timeout=10000&country=all&ssl=all&anonymity=all");
            const text = await res.text();
            this.proxies = text.split('\n').map(p => p.trim()).filter(p => p.length > 5);
            console.log(`Załadowano ${this.proxies.length} darmowych serwerów proxy.`);
        } catch (err) {
            console.error("Nie udało się pobrać proxy!", err.message);
        }
    }
    
    getProxy() {
        if (this.proxies.length === 0) return null;
        return this.proxies[Math.floor(Math.random() * this.proxies.length)];
    }
    
    removeProxy(proxy) {
        this.proxies = this.proxies.filter(p => p !== proxy);
    }
}

// ----------------------------------------------------
// FUNKCJE POMOCNICZE
// ----------------------------------------------------
async function loadProcessedShas() {
    const processed = new Set();
    try {
        const content = await fs.readFile(DATASET_FILE, 'utf8');
        const lines = content.split('\n').filter(l => l.trim().length > 0);
        for (const line of lines) {
            try {
                const parsed = JSON.parse(line);
                if (parsed.metadata && parsed.metadata.sha) processed.add(parsed.metadata.sha);
            } catch (e) {}
        }
    } catch (e) {
        // Plik jeszcze nie istnieje, to normalne
    }
    return processed;
}

const sleep = ms => new Promise(r => setTimeout(r, ms));

function buildPrompt(iconsBatch) {
    let prompt = `You are a UI icon expert. You receive a BATCH of ${iconsBatch.length} icons. For each, you get its original FILENAME, its SVG code and a \`sha\` identifier.
Return ONLY a JSON array (length ${iconsBatch.length}). Do not write markdown blocks (\`\`\`json), just the raw JSON array.
Each element MUST match exactly this structure:
{
  "sha": "<the identifier given>",
  "semantic_category": "<navigation | action | content | communication | status | user | commerce | controls | system | time | nature | transport | editing | audio | security | media | other>",
  "style_family": "<line | filled | duotone | multicolor>",
  "user_prompt_en": "<one-sentence task IN ENGLISH: which icon + style + stroke width (IF APPLICABLE) + palette + grid size>",
  "composition": "<2-3 sentences IN ENGLISH: base shapes, proportions, layout on 24x24 grid>",
  "thought": "<step-by-step IN ENGLISH: why these path/rect/circle, how coordinates are built>"
}

CRITICAL RULES:
1. Pay close attention to the FILENAME. If the filename says "right", the icon points or aligns RIGHT. Do NOT hallucinate "left" if the file says "right" (and vice-versa).
2. Look EXACTLY at the SVG code structure. If the SVG uses filled rectangles/polygons (e.g. \`h16v4H2z\`) or lacks a \`stroke\` attribute, it is a FILLED style or uses filled geometric shapes. DO NOT hallucinate that it has a "2px stroke width" if the SVG relies on \`fill\` and not \`stroke\`. Only mention stroke width if the code explicitly implies a line-drawn stroke.
3. COUNT the exact number of \`<path>\`, \`<circle>\`, \`<rect>\`, \`<line>\`, \`<polygon>\` tags in the SVG. Do NOT hallucinate "the third path" or "the second path" if there are fewer path tags in the code. Your \`thought\` process MUST match the actual physical number of XML tags!
4. Pay attention to the EXACT END of a path string. If a path ends with a curve \`...-9.435\` or \`z\`, that is its ending. Do not hallucinate that a command from the middle of the string (like \`h24\`) is the end.
5. If a single \`<path>\` uses multiple \`M\` or \`m\` commands, it is drawing multiple disconnected shapes or cutting out holes (like eyes in a face) using SVGO's path merging. Explicitly describe this as "a single path using multiple move-to commands to draw both the main shape and cutouts/details".
6. PATH-TRACED STROKES (SIMULATED OUTLINES): If the filename implies "outlined" but the SVG code LACKS \`stroke\` and \`stroke-width\` attributes, it means the stroke was converted to a filled path boundary (e.g., drawing the top edge, wrapping around, and returning via the bottom edge). DO NOT mention "stroke width" in the prompt or composition. You MUST state: "Outlined style simulated using a filled polygon path, no explicit strokes". In the thought section, explain that the path traces the perimeter/boundary of the lines rather than drawing a single stroked line.
7. IMPLICIT GEOMETRY: When a path draws a simulated stroke, it has to draw one side, trace the point, and return along the other side. Correctly identify this "return" journey in the path commands instead of assuming it's a simple straight line.
8. NEGATIVE SPACE & HOLES: If a path uses \`evenodd\` fill-rule or multiple \`M\`/\`m\` commands where one shape is inside another, it is cutting out a hole (negative space). Do NOT describe this as an overlapping shape on top of another; explicitly note the cutout/hole effect.

Here are the icons to process:\n\n`;

    for (const icon of iconsBatch) {
        prompt += `--- ICON SHA: ${icon.sha} ---\nFILENAME: ${icon.file}\nSVG CODE:\n${icon.svg}\n\n`;
    }
    return prompt;
}

// ----------------------------------------------------
// GŁÓWNA LOGIKA API
// ----------------------------------------------------
async function processBatch(batch, keyManager, proxyManager) {
    const prompt = buildPrompt(batch);
    const payload = {
        model: MODEL_NAME,
        messages: [{ role: "user", content: prompt }],
        max_tokens: 4096,
        temperature: 0.1,
        top_p: 1.0,
        stream: false
    };

    let attempt = 0;
    while (true) {
        attempt++;
        const apiKey = await keyManager.getAvailableKey();
        const proxy = proxyManager.getProxy();
        const agent = proxy ? new HttpsProxyAgent(`http://${proxy}`) : undefined;
        
        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 90000);
            
            const response = await fetchNode(NIM_API_URL, {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${apiKey}`,
                    "Accept": "application/json",
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(payload),
                agent: agent,
                signal: controller.signal
            });
            clearTimeout(timeoutId);

            if (!response.ok) {
                if (response.status === 403 || response.status === 502 || response.status === 503) {
                    if (proxy) proxyManager.removeProxy(proxy);
                }
                if (response.status === 429) {
                    throw new Error("429 Too Many Requests");
                }
                throw new Error(`HTTP ${response.status}: ${await response.text()}`);
            }

            const data = await response.json();
            let contentText = data.choices[0].message.content.trim();
            
            // Czyszczenie z ewentualnego formatowania markdowna
            if (contentText.startsWith("```")) {
                contentText = contentText.replace(/^```json/i, '').replace(/^```/, '').replace(/```$/, '').trim();
            }

            const parsedArray = JSON.parse(contentText);
            if (!Array.isArray(parsedArray)) {
                throw new Error("API nie zwróciło tablicy JSON.");
            }
            
            return parsedArray;
                    } catch (error) {
                if (proxy && (error.name === "AbortError" || error.code === "ECONNRESET" || error.code === "ENOTFOUND" || error.code === "ETIMEDOUT" || error.message.includes("network"))) {
                    proxyManager.removeProxy(proxy); // Usuń martwe proxy
                }
                
                let retryDelay = Math.min(2000 * Math.pow(2, attempt - 1), 60000);
                if (error.message.includes("429") && attempt >= 5) {
                    retryDelay = 1800000; // 30 minut
                    console.log(`[Błąd Batcha] Próba ${attempt} zawiodła (429). Krytyczny timeout! Usypiam wątek na 30 minut...`);
                } else if ((error.name === "SyntaxError" || error.message.includes("JSON")) && attempt >= 3) {
                    console.log(`[Błąd Batcha] Trwale zepsuty JSON w próbie ${attempt}: ${error.message}. Pomijam tę paczkę (10 ikon)!`);
                    return [];
                } else {
                    console.log(`[Błąd Batcha] Próba ${attempt} zawiodła (Proxy: ${proxy ? proxy : 'Brak'}): ${error.message}. Ponawiam za ${retryDelay}ms...`);
                }
                await sleep(retryDelay);
            }
    }
}

// ----------------------------------------------------
// MAIN
// ----------------------------------------------------
async function main() {
    console.log("Ładowanie kluczy z keys.txt...");
    const keysContent = await fs.readFile(KEYS_FILE, 'utf8');
    const keys = keysContent.split('\n').map(k => k.trim()).filter(k => k.length > 20);
    
    if (keys.length === 0) {
        console.error("Brak kluczy w pliku keys.txt!");
        process.exit(1);
    }
    console.log(`Załadowano kluczy: ${keys.length}`);
    const keyManager = new KeyManager(keys);

    const proxyManager = new ProxyManager();
    await proxyManager.loadProxies();

    console.log("Sprawdzanie już przetworzonych plików...");
    const processedShas = await loadProcessedShas();
    console.log(`Już wygenerowano opisów w dataset: ${processedShas.size}`);

    let files = (await fs.readdir(RAW_DATA_DIR)).filter(f => f.endsWith('.svg'));
    files.sort(); // Sortowanie gwarantuje ten sam podział plików na wszystkich maszynach
    console.log(`Wszystkich plików w data/filtered: ${files.length}`);

    // LOGIKA SHARDINGU (Podział na maszyny chmurowe)
    const shardArg = process.argv.find(arg => arg.startsWith('--shard='));
    if (shardArg) {
        const [part, total] = shardArg.replace('--shard=', '').split('/');
        const shardIndex = parseInt(part);
        const totalShards = parseInt(total);
        console.log(`Aktywowano Sharding! Maszyna ${shardIndex} z ${totalShards}`);
        
        const chunkSize = Math.ceil(files.length / totalShards);
        const startIndex = (shardIndex - 1) * chunkSize;
        const endIndex = startIndex + chunkSize;
        
        files = files.slice(startIndex, endIndex);
        console.log(`Pliki przypisane do tej maszyny: ${files.length} (od indeksu ${startIndex} do ${endIndex})`);
    }

    // Przygotowanie kolejki
    const pendingIcons = [];
    for (const file of files) {
        const fullPath = path.join(RAW_DATA_DIR, file);
        const svgCode = await fs.readFile(fullPath, 'utf8');
        const sha = crypto.createHash('sha256').update(svgCode).digest('hex');
        
        if (!processedShas.has(sha)) {
            pendingIcons.push({
                file: file,
                sha: sha,
                svg: svgCode
            });
        }
    }

    console.log(`Ikon pozostających do przetworzenia: ${pendingIcons.length}`);

    // Podniesiona konkurencja dzięki proxy!
    const CONCURRENCY = 20; 
    let currentIndex = 0;
    let savedCount = 0;

    async function worker(workerId) {
        while (currentIndex < pendingIcons.length) {
            // Pobierz paczkę ikon z głównej kolejki (mutex-like by atomic index increment)
            const batch = [];
            for (let i = 0; i < BATCH_SIZE && currentIndex < pendingIcons.length; i++) {
                batch.push(pendingIcons[currentIndex++]);
            }

            if (batch.length === 0) break;

            const results = await processBatch(batch, keyManager, proxyManager);
            
            if (results && Array.isArray(results)) {
                // Zapisz wyniki natychmiastowo, by zapobiec utracie po zamknięciu programu
                let appendString = "";
                for (const res of results) {
                    // Walidacja czy model zwrócił poprawne sha
                    const originalIcon = batch.find(b => b.sha === res.sha);
                    if (originalIcon) {
                        const finalObject = {
                            file: originalIcon.file,
                            svg: originalIcon.svg,
                            metadata: res
                        };
                        appendString += JSON.stringify(finalObject) + "\n";
                        savedCount++;
                    }
                }
                
                if (appendString) {
                    await fs.appendFile(DATASET_FILE, appendString, 'utf8');
                    console.log(`[Worker ${workerId}] Zapisano paczkę. Zapisano łącznie z obecnej sesji: ${savedCount}`);
                }
            }
        }
    }

    console.log(`\nStartujemy! Konkurencja: ${CONCURRENCY} wątków, Batch: ${BATCH_SIZE}`);
    const promises = [];
    for (let i = 1; i <= CONCURRENCY; i++) {
        promises.push(worker(i));
    }

    await Promise.all(promises);
    console.log("\n🎉 ZAKOŃCZONO! Cały zbiór został opisany!");
}

main().catch(console.error);
