import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';

// ----------------------------------------------------
// KONFIGURACJA OLLAMA
// ----------------------------------------------------
const OLLAMA_URL = "http://localhost:11434/api/chat";
const MODEL_NAME = "qwen3.5:4b";
const RAW_DATA_DIR = path.join(process.cwd(), 'data', 'filtered');

function buildPrompt(iconsBatch) {
    let prompt = `You are an expert SVG analyst. Your task is to analyze the provided SVG icons and return EXACTLY a JSON array of objects.
Do not output any markdown formatting, do not output \`\`\`json, do not say "Here is the result". Output ONLY raw valid JSON starting with [ and ending with ].

For each icon, generate metadata matching this structure:
{
  "sha": "<string>",
  "semantic_category": "<string (e.g. communication, nature, system, media, editing)>",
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

async function testOllama() {
    console.log(`Lokalny test modelu ${MODEL_NAME} przez Ollama...`);
    const files = (await fs.readdir(RAW_DATA_DIR)).filter(f => f.endsWith('.svg'));
    
    // Wybieramy 2 pliki testowe - idealnie trudniejsze (jeden fill, jeden path-traced)
    const testFiles = files.slice(100, 102); 
    const batch = [];
    
    for (const file of testFiles) {
        const fullPath = path.join(RAW_DATA_DIR, file);
        const svgCode = await fs.readFile(fullPath, 'utf8');
        const sha = crypto.createHash('sha256').update(svgCode).digest('hex');
        batch.push({ file, sha, svg: svgCode });
    }

    const prompt = buildPrompt(batch);
    const payload = {
        model: MODEL_NAME,
        messages: [{ role: "user", content: prompt }],
        stream: false,
        options: {
            temperature: 0.1,
            top_p: 1.0,
            num_ctx: 4096
        }
    };

    console.log("Wysyłanie zapytania do lokalnego modelu...");
    const startTime = Date.now();
    
    try {
        const response = await fetch(OLLAMA_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${await response.text()}`);
        }

        const data = await response.json();
        const endTime = Date.now();
        console.log(`Zakończono w: ${(endTime - startTime) / 1000}s`);
        
        let textResult = data.message?.content || "";
        console.log("\n--- SUROWY WYNIK ---");
        console.log(textResult);
        console.log("\n--- CAŁY OBIEKT DATA ---");
        console.log(JSON.stringify(data, null, 2));
        
        console.log("\n--- PRÓBA PARSOWANIA JSON ---");
        try {
            const parsed = JSON.parse(textResult);
            console.log(`Sukces! Zwrócono ${parsed.length} obiektów JSON.`);
            console.log(JSON.stringify(parsed, null, 2));
        } catch (e) {
            console.error("BŁĄD: Zwrócony tekst nie jest poprawnym JSON-em!", e.message);
        }

    } catch (err) {
        console.error("Błąd podczas odpytywania Ollama:", err.message);
    }
}

testOllama();
