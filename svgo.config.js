export default {
    multipass: true,
    js2svg: {
        indent: 2,
        pretty: true,
    },
    plugins: [
        {
            name: 'preset-default',
            params: {
                overrides: {
                    removeViewBox: false,
                    cleanupIds: false, // Zachowujemy niektóre ID jeśli są użyte
                    convertPathData: {
                        floatPrecision: 3,
                        transformPrecision: 5,
                        smartStroking: true,
                    },
                    cleanupNumericValues: {
                        floatPrecision: 3,
                    },
                    convertTransform: true, // Bardzo ważne do spłaszczania viewBoxów!
                },
            },
        },
        'removeDimensions', // Usuwa sztywne width/height na rzecz viewBox
        {
            name: 'removeAttrs',
            params: {
                attrs: '(fill|stroke|class|style|data-.*)', 
                // UWAGA: To jest przykładowa agresywna konfiguracja, 
                // w Etapie 2 podmienimy fill/stroke logicznie w kodzie Node.js
            }
        },
        'removeStyleElement', // Usuwa tagi <style>
        'removeScriptElement', // Usuwa potencjalnie niebezpieczne JS
    ],
};
