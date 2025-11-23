// build.js

const fs = require('fs').promises;
const path = require('path');

// --- ¡IMPORTANTE! CAMBIA ESTA CONTRASEÑA ---
const ADMIN_PASSWORD = 'mi_contraseña_super_segura_123';

async function build() {
    console.log('Iniciando construcción estática...');
    try {
        // --- LEER DATOS ---
        const productsData = await fs.readFile(path.join(__dirname, 'products.json'), 'utf8');
        const categoriesData = await fs.readFile(path.join(__dirname, 'categories.json'), 'utf8');

        // --- CREAR LA CARPETA PUBLIC SI NO EXISTE ---
        const publicDir = path.join(__dirname, 'public');
        if (!fs.existsSync(publicDir)) {
            await fs.mkdir(publicDir, { recursive: true });
        }

        // --- COPIAR ARCHIVOS ESENCIALES A PUBLIC ---
        await fs.copyFile(path.join(__dirname, 'index.html'), path.join(publicDir, 'index.html'));
        await fs.copyFile(path.join(__dirname, 'style.css'), path.join(publicDir, 'style.css'));

        // --- CREAR EL products.js PARA EL FRONTEND ---
        // Este archivo solo contendrá los datos, no la lógica del servidor
        const frontendProductsData = productsData.toString();
        await fs.writeFile(path.join(publicDir, 'products.js'), frontendProductsData);

        console.log('¡Construcción estática completada!');
    } catch (error) {
        console.error('Error durante la construcción estática:', error);
        process.exit(1);
    }
}

build();