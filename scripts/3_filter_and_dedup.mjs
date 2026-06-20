import { promises as fs } from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { optimize, loadConfig } from 'svgo';

const RAW_DIR = path.join(process.cwd(), 'data', 'raw_iconify');
const OUT_DIR = path.join(process.cwd(), 'data', 'filtered');

// Set do przechowywania unikalnych hashów SHA256 (Deduplikacja w RAM)
const seenHashes = new Set();

let stats = {
    totalScanned: 0,
    rejectedSize: 0,
    rejectedNonSquare: 0,
    rejectedSvgoError: 0,
    duplicates: 0,
    saved: 0
};

async function processDirectory(dirPath) {
    const entries = await fs.readdir(dirPath, { withFileTypes: true });
    
    // Ustawiamy konfigurację SVGO
    const svgoConfig = await loadConfig(path.join(process.cwd(), 'svgo.config.js'));
    
    for (const entry of entries) {
        const fullPath = path.join(dirPath, entry.name);
        
        if (entry.isDirectory()) {
            await processDirectory(fullPath);
        } else if (entry.name.endsWith('.svg')) {
            stats.totalScanned++;
            
            try {
                let content = await fs.readFile(fullPath, 'utf8');
                
                // 1. Filtr rozmiaru
                if (content.length < 50 || content.length > 8000) {
                    stats.rejectedSize++;
                    continue;
                }
                
                // 2. Filtr ViewBox (wyciągamy z tagu <svg>)
                const viewBoxMatch = content.match(/viewBox="([^"]+)"/);
                if (!viewBoxMatch) {
                    stats.rejectedNonSquare++;
                    continue;
                }
                
                const parts = viewBoxMatch[1].split(/[ ,]+/);
                if (parts.length !== 4) {
                    stats.rejectedNonSquare++;
                    continue;
                }
                
                const minX = parseFloat(parts[0]);
                const minY = parseFloat(parts[1]);
                const w = parseFloat(parts[2]);
                const h = parseFloat(parts[3]);
                
                if (w !== h || w <= 0) {
                    // Odrzucamy ikony niekwadratowe
                    stats.rejectedNonSquare++;
                    continue;
                }
                
                // Normalizacja do 24x24
                if (w !== 24 || minX !== 0 || minY !== 0) {
                    const scale = 24 / w;
                    // Wyciągamy zawartość <svg> ... </svg>
                    const bodyMatch = content.match(/<svg[^>]*>([\s\S]*?)<\/svg>/i);
                    if (bodyMatch && bodyMatch[1]) {
                        let transformStr = "";
                        if (scale !== 1) transformStr += `scale(${scale}) `;
                        if (minX !== 0 || minY !== 0) transformStr += `translate(${-minX}, ${-minY})`;
                        
                        content = `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">\n<g transform="${transformStr.trim()}">\n${bodyMatch[1]}\n</g>\n</svg>`;
                    }
                }
                
                // 3. Optymalizacja SVGO (to również wyczyści tagi <style>, <script> i spłaszczy viewBox transform)
                const result = optimize(content, { ...svgoConfig, path: fullPath });
                
                if (result.error) {
                    stats.rejectedSvgoError++;
                    continue;
                }
                
                const finalSvg = result.data;
                
                // 4. Hashowanie (SHA256)
                const hash = crypto.createHash('sha256').update(finalSvg).digest('hex');
                if (seenHashes.has(hash)) {
                    stats.duplicates++;
                    continue;
                }
                
                // Dodajemy hash i zapisujemy ikonę
                seenHashes.add(hash);
                
                // Generujemy unikalną nazwę pliku w jednym płaskim katalogu
                // format: nazwa_paczki_nazwa_ikony.svg
                const folderName = path.basename(dirPath);
                const safeIconName = entry.name.replace('.svg', '');
                const savePath = path.join(OUT_DIR, `${folderName}_${safeIconName}.svg`);
                
                await fs.writeFile(savePath, finalSvg, 'utf8');
                stats.saved++;
                
                if (stats.totalScanned % 5000 === 0) {
                    console.log(`Przeskanowano: ${stats.totalScanned} | Unikalne zapisane: ${stats.saved} | Zduplikowane: ${stats.duplicates}`);
                }
                
            } catch (err) {
                // Pomiń nieczytelne pliki
                stats.rejectedSvgoError++;
            }
        }
    }
}

async function main() {
    await fs.mkdir(OUT_DIR, { recursive: true });
    
    console.log("Rozpoczynamy skanowanie, filtrowanie i deduplikację...");
    await processDirectory(RAW_DIR);
    
    console.log("\n====== PODSUMOWANIE ETAPU 2 ======");
    console.log(`Przeskanowano plików: ${stats.totalScanned}`);
    console.log(`Odrzucone (zbyt małe/duże kodowo): ${stats.rejectedSize}`);
    console.log(`Odrzucone (niekwadratowe viewBox): ${stats.rejectedNonSquare}`);
    console.log(`Odrzucone (błąd parsera SVGO): ${stats.rejectedSvgoError}`);
    console.log(`DUPLIKATY (usunięto): ${stats.duplicates}`);
    console.log(`-----------------------------------`);
    console.log(`✅ OCALAŁE, UNIKALNE IKONY (24x24): ${stats.saved}`);
}

main().catch(console.error);
