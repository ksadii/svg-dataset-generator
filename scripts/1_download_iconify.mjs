import { promises as fs } from 'node:fs';
import path from 'node:path';
import { locate } from '@iconify/json';

// Lista kolekcji do wyciągnięcia
const collections = [
    'lucide', 'heroicons', 'tabler', 'ph', 'ri', 'bi', 'iconoir', 'mingcute',
    'solar', 'mage', 'material-symbols', 'mdi', 'fluent', 'carbon', 'ant-design',
    'icon-park', 'octicon', 'feather', 'ion', 'fa6-solid', 'fa6-regular', 'eva',
    'bx', 'gg', 'uil', 'akar-icons', 'teenyicons', 'pepicons-pop', 'pepicons-pencil',
    'flowbite', 'jam', 'majesticons', 'radix-icons', 'circum', 'gridicons', 'mynaui',
    'hugeicons', 'streamline', 'line-md', 'la', 'tdesign', 'cil', 'healthicons',
    'basil', 'pixelarticons', 'typcn', 'mono-icons', 'dripicons', 'icomoon-free',
    'system-uicons', 'subway', 'clarity', 'lets-icons', 'prime', 'vaadin',
    'grommet-icons', 'wi', 'foundation', 'weui', 'ep', 'pajamas', 'maki',
    'entypo', 'zondicons', 'bytesize'
];

const OUT_DIR = path.join(process.cwd(), 'data', 'raw_iconify');

async function main() {
    await fs.mkdir(OUT_DIR, { recursive: true });

    let totalIcons = 0;

    for (const prefix of collections) {
        console.log(`Przetwarzanie kolekcji: ${prefix}...`);
        
        try {
            // Zlokalizuj plik JSON dla danej kolekcji w paczce @iconify/json
            const filename = locate(prefix);
            const content = await fs.readFile(filename, 'utf8');
            const iconSet = JSON.parse(content);
            
            const setDir = path.join(OUT_DIR, prefix);
            await fs.mkdir(setDir, { recursive: true });

            let count = 0;
            // iconSet.icons to mapa: nazwa_ikony -> { body, width, height, ... }
            for (const [iconName, iconData] of Object.entries(iconSet.icons)) {
                // Wygeneruj standardowy tag SVG z body
                // W @iconify/json szerokość i wysokość to domyślnie 24, lub to co ma zestaw.
                // Jeśli width/height nie są podane, bierzemy z głównego obiektu iconSet.info
                const width = iconData.width || iconSet.width || 24;
                const height = iconData.height || iconSet.height || 24;
                const left = iconData.left || iconSet.left || 0;
                const top = iconData.top || iconSet.top || 0;
                
                const svgContent = `<svg viewBox="${left} ${top} ${width} ${height}" xmlns="http://www.w3.org/2000/svg">\n  ${iconData.body}\n</svg>`;
                
                const filePath = path.join(setDir, `${iconName}.svg`);
                await fs.writeFile(filePath, svgContent, 'utf8');
                count++;
                totalIcons++;
            }
            console.log(`  Zapisano ${count} ikon z ${prefix}.`);
        } catch (err) {
            console.error(`  [BŁĄD] Nie udało się przetworzyć kolekcji ${prefix}: ${err.message}`);
        }
    }
    
    console.log(`\n🎉 Gotowe! Zapisano łącznie ${totalIcons} ikon SVG w ${OUT_DIR}`);
}

main().catch(console.error);
