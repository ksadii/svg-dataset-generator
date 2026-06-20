import fetch from 'node-fetch';
import { HttpsProxyAgent } from 'https-proxy-agent';
import fs from 'node:fs/promises';

async function getProxies() {
    console.log("Pobieranie darmowych proxy...");
    const res = await fetch("https://api.proxyscrape.com/v2/?request=displayproxies&protocol=http&timeout=5000&country=all&ssl=all&anonymity=all");
    const text = await res.text();
    const proxies = text.split('\n').map(p => p.trim()).filter(p => p.length > 5);
    console.log(`Pobrano ${proxies.length} proxy.`);
    return proxies;
}

async function testProxy() {
    const proxies = await getProxies();
    const keysContent = await fs.readFile('keys.txt', 'utf8');
    const apiKey = keysContent.split('\n').map(k => k.trim()).filter(k => k.length > 20)[0];

    const payload = {
        model: "moonshotai/kimi-k2.6",
        messages: [{ role: "user", content: "Test ping" }],
        max_tokens: 10
    };

    console.log("Testowanie NVIDIA NIM API przez 5 losowych proxy...");
    
    for (let i = 0; i < 5; i++) {
        const proxy = proxies[Math.floor(Math.random() * proxies.length)];
        const proxyUrl = `http://${proxy}`;
        console.log(`\nPróba ${i+1}: Używam proxy ${proxyUrl}`);
        
        const agent = new HttpsProxyAgent(proxyUrl);
        
        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 10000);
            
            const response = await fetch("https://integrate.api.nvidia.com/v1/chat/completions", {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${apiKey}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(payload),
                agent: agent,
                signal: controller.signal
            });
            clearTimeout(timeoutId);

            if (response.ok) {
                console.log(`SUKCES! Połączenie udane przez ${proxyUrl}`);
                const data = await response.json();
                console.log("Odpowiedź:", data.choices[0].message.content);
                return;
            } else {
                console.log(`BŁĄD API: HTTP ${response.status} - ${await response.text()}`);
            }
        } catch (err) {
            console.log(`BŁĄD SIECI / TIMEOUT dla proxy ${proxyUrl}:`, err.message);
        }
    }
}

testProxy();
