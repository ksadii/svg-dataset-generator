import fs from 'node:fs/promises';
import path from 'node:path';

async function testApi() {
    const keys = (await fs.readFile('keys.txt', 'utf8')).split('\n').map(k => k.trim()).filter(k => k.length > 20);
    const RAW_DATA_DIR = path.join(process.cwd(), 'data', 'filtered');
    const files = (await fs.readdir(RAW_DATA_DIR)).filter(f => f.endsWith('.svg'));
    
    // Pobierz jedną losową ikonę do testu
    const testIconFile = files[0];
    const svgCode = await fs.readFile(path.join(RAW_DATA_DIR, testIconFile), 'utf8');
    
    const prompt = `You are a UI icon expert. You receive a BATCH of 1 icons. For each, you get its SVG code and a sha identifier.
Return ONLY a JSON array (length 1). Do not write markdown blocks (\`\`\`json), just the raw JSON array.
Each element MUST match exactly this structure:
{
  "sha": "<the identifier given>",
  "semantic_category": "<navigation | action | content | communication | status | user | commerce | controls | system | time | nature | transport | editing | audio | security | media | other>",
  "style_family": "<line | filled | duotone | multicolor>",
  "user_prompt_en": "<one-sentence task IN ENGLISH: which icon + style + stroke width + palette + grid size>",
  "composition": "<2-3 sentences IN ENGLISH: base shapes, proportions, layout on 24x24 grid>",
  "thought": "<step-by-step IN ENGLISH: why these path/rect/circle, how coordinates are built, why this stroke-width/linecap/linejoin, pixel snapping rationale>"
}

Here are the icons to process:

--- ICON SHA: test-sha-123 ---
${svgCode}
`;

    console.log('Wysyłanie próbnego zapytania do NVIDIA NIM (Kimi K2.6) dla ikony:', testIconFile);

    const response = await fetch('https://integrate.api.nvidia.com/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${keys[0]}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            model: 'moonshotai/kimi-k2.6',
            messages: [{ role: 'user', content: prompt }],
            max_tokens: 2000,
            temperature: 0.3
        })
    });

    if (!response.ok) {
        console.error(`Błąd HTTP: ${response.status} ${await response.text()}`);
        console.log("Nagłówki odpowiedzi:");
        response.headers.forEach((value, name) => {
            console.log(`${name}: ${value}`);
        });
        process.exit(1);
    }

    const data = await response.json();
    console.log('\n✅ SUKCES! Odpowiedź od modelu Kimi:');
    console.log(data.choices[0].message.content);
}

testApi();
