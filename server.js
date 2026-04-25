const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static('public'));
app.use(express.json());

app.get('/api/pokemon', (req, res) => {
    try {
        const data1 = fs.readFileSync(path.join(__dirname, 'data', 'pokemon.json'), 'utf8');
        const data2 = fs.readFileSync(path.join(__dirname, 'data', 'pokemon_extra.json'), 'utf8');
        const pokemon1 = JSON.parse(data1);
        const pokemon2 = JSON.parse(data2);
        const allPokemon = [...pokemon1, ...pokemon2];
        res.json(allPokemon);
    } catch (error) {
        console.error('Error reading pokemon data:', error);
        res.status(500).json({ error: 'Failed to load pokemon data' });
    }
});

app.get('/api/pokemon/:id', (req, res) => {
    try {
        const data1 = fs.readFileSync(path.join(__dirname, 'data', 'pokemon.json'), 'utf8');
        const data2 = fs.readFileSync(path.join(__dirname, 'data', 'pokemon_extra.json'), 'utf8');
        const pokemon1 = JSON.parse(data1);
        const pokemon2 = JSON.parse(data2);
        const allPokemon = [...pokemon1, ...pokemon2];
        const item = allPokemon.find(p => p.id === parseInt(req.params.id));
        
        if (!item) {
            return res.status(404).json({ error: 'Pokemon not found' });
        }
        
        res.json(item);
    } catch (error) {
        console.error('Error reading pokemon data:', error);
        res.status(500).json({ error: 'Failed to load pokemon data' });
    }
});

app.get('/api/search', (req, res) => {
    try {
        const { q, tier, attribute } = req.query;
        const data1 = fs.readFileSync(path.join(__dirname, 'data', 'pokemon.json'), 'utf8');
        const data2 = fs.readFileSync(path.join(__dirname, 'data', 'pokemon_extra.json'), 'utf8');
        const pokemon1 = JSON.parse(data1);
        const pokemon2 = JSON.parse(data2);
        let pokemon = [...pokemon1, ...pokemon2];
        
        if (q) {
            const query = q.toLowerCase();
            pokemon = pokemon.filter(p => 
                p.name.toLowerCase().includes(query) ||
                p.attributes.some(attr => attr.toLowerCase().includes(query))
            );
        }
        
        if (tier) {
            pokemon = pokemon.filter(p => p.tier === tier);
        }
        
        if (attribute) {
            pokemon = pokemon.filter(p => p.attributes.includes(attribute));
        }
        
        res.json(pokemon);
    } catch (error) {
        console.error('Error searching pokemon:', error);
        res.status(500).json({ error: 'Failed to search pokemon' });
    }
});

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`洛克王国精灵百科服务器运行在 http://localhost:${PORT}`);
    console.log(`数据来源：洛克王国世界 ${new Date().getFullYear()} 版`);
});
