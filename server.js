// server.js

const express = require('express');
const fs = require('fs').promises;
const path = require('path');

const app = express();
const PORT = 8080;
const ADMIN_PASSWORD = 'Linda.1*234';

app.use(express.json({ limit: '10mb' }));
app.use(express.static('public'));

const checkAdminAuth = (req, res, next) => {
    const password = req.headers['x-admin-password'];
    if (password === ADMIN_PASSWORD) {
        next();
    } else {
        res.status(401).json({ error: 'No autorizado' });
    }
};

// --- Rutas de la API ---

// Ruta PÚBLICA para obtener productos (ahora puede filtrar por categoría)
app.get('/api/products', async (req, res) => {
    try {
        const data = await fs.readFile(path.join(__dirname, 'products.json'), 'utf8');
        let products = JSON.parse(data);

        // NUEVO: Filtrar por categoría si se proporciona en la query string
        const { category } = req.query;
        if (category) {
            products = products.filter(p => p.category === category);
        }

        res.json(products);
    } catch (error) {
        res.status(500).send('Error al leer los productos.');
    }
});

// Ruta PÚBLICA para obtener categorías
app.get('/api/categories', async (req, res) => {
    try {
        const data = await fs.readFile(path.join(__dirname, 'categories.json'), 'utf8');
        res.json(JSON.parse(data));
    } catch (error) {
        res.status(500).send('Error al leer las categorías.');
    }
});

// Ruta PROTEGIDA para actualizar una categoría
app.put('/api/categories/:name', checkAdminAuth, async (req, res) => {
    try {
        const { name } = req.params;
        const { icon } = req.body;
        const data = await fs.readFile(path.join(__dirname, 'categories.json'), 'utf8');
        let categories = JSON.parse(data);
        const categoryIndex = categories.findIndex(c => c.name === name);
        if (categoryIndex !== -1) {
            categories[categoryIndex].icon = icon;
            await fs.writeFile(path.join(__dirname, 'categories.json'), JSON.stringify(categories, null, 2));
            res.json(categories[categoryIndex]);
        } else {
            res.status(404).send('Categoría no encontrada.');
        }
    } catch (error) {
        res.status(500).send('Error al actualizar la categoría.');
    }
});

// Ruta para verificar la contraseña de administrador
app.post('/api/login', (req, res) => {
    const { password } = req.body;
    if (password === ADMIN_PASSWORD) {
        res.json({ success: true, message: 'Autenticación correcta' });
    } else {
        res.status(401).json({ success: false, message: 'Contraseña incorrecta' });
    }
});

// Rutas PROTEGIDAS para productos
app.post('/api/products', checkAdminAuth, async (req, res) => {
    try {
        const newProduct = req.body;
        const data = await fs.readFile(path.join(__dirname, 'products.json'), 'utf8');
        const products = JSON.parse(data);
        newProduct.id = Date.now();
        products.push(newProduct);
        await fs.writeFile(path.join(__dirname, 'products.json'), JSON.stringify(products, null, 2));
        res.status(201).json(newProduct);
    } catch (error) {
        res.status(500).send('Error al guardar el producto.');
    }
});

app.put('/api/products/:id', checkAdminAuth, async (req, res) => {
    try {
        const { id } = req.params;
        const updatedProductData = req.body;
        const data = await fs.readFile(path.join(__dirname, 'products.json'), 'utf8');
        let products = JSON.parse(data);
        const productIndex = products.findIndex(p => p.id == id);
        if (productIndex !== -1) {
            products[productIndex] = { ...products[productIndex], ...updatedProductData };
            await fs.writeFile(path.join(__dirname, 'products.json'), JSON.stringify(products, null, 2));
            res.json(products[productIndex]);
        } else {
            res.status(404).send('Producto no encontrado.');
        }
    } catch (error) {
        res.status(500).send('Error al actualizar el producto.');
    }
});

app.delete('/api/products/:id', checkAdminAuth, async (req, res) => {
    try {
        const { id } = req.params;
        const data = await fs.readFile(path.join(__dirname, 'products.json'), 'utf8');
        let products = JSON.parse(data);
        const newProductsList = products.filter(p => p.id != id);
        if (products.length === newProductsList.length) {
            return res.status(404).send('Producto no encontrado.');
        }
        await fs.writeFile(path.join(__dirname, 'products.json'), JSON.stringify(newProductsList, null, 2));
        res.status(204).send();
    } catch (error) {
        res.status(500).send('Error al eliminar el producto.');
    }
});

app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});