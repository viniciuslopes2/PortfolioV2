const express = require('express');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = 3000;

const ROOT = __dirname;
const DATA_DIR = path.join(ROOT, 'data');
const UPLOAD_DIR = path.join(ROOT, 'uploads');
const ALLOWED_EXT = ['.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg'];
const ENTITIES = ['projetos', 'certificados', 'experiencias', 'formacao', 'cursos'];

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

app.use(express.json({ limit: '1mb' }));

const storage = multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
    filename: (_req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase();
        cb(null, `${crypto.randomUUID()}${ext}`);
    },
});

const upload = multer({
    storage,
    limits: { fileSize: 8 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase();
        if (!ALLOWED_EXT.includes(ext)) {
            return cb(new Error('Extensão não permitida'));
        }
        cb(null, true);
    },
});

function dataFile(entity) {
    return path.join(DATA_DIR, `${entity}.json`);
}

function loadData(entity) {
    const file = dataFile(entity);
    if (!fs.existsSync(file)) return [];
    return JSON.parse(fs.readFileSync(file, 'utf-8'));
}

function saveData(entity, items) {
    fs.writeFileSync(dataFile(entity), JSON.stringify(items, null, 2), 'utf-8');
}

function validateEntity(req, res, next) {
    if (!ENTITIES.includes(req.params.entity)) {
        return res.status(404).json({ error: 'Entidade desconhecida' });
    }
    next();
}

app.get('/api/:entity', validateEntity, (req, res) => {
    res.json(loadData(req.params.entity));
});

app.get('/api/:entity/:id', validateEntity, (req, res) => {
    const item = loadData(req.params.entity).find(
        (i) => String(i.id) === String(req.params.id)
    );
    if (!item) return res.status(404).json({ error: 'Não encontrado' });
    res.json(item);
});

app.post('/api/:entity', validateEntity, (req, res) => {
    const items = loadData(req.params.entity);
    const item = { ...req.body, id: crypto.randomUUID() };
    items.push(item);
    saveData(req.params.entity, items);
    res.status(201).json(item);
});

app.put('/api/:entity/:id', validateEntity, (req, res) => {
    const items = loadData(req.params.entity);
    const idx = items.findIndex((i) => String(i.id) === String(req.params.id));
    if (idx === -1) return res.status(404).json({ error: 'Não encontrado' });
    items[idx] = { ...req.body, id: items[idx].id };
    saveData(req.params.entity, items);
    res.json(items[idx]);
});

app.delete('/api/:entity/:id', validateEntity, (req, res) => {
    const items = loadData(req.params.entity);
    const filtered = items.filter((i) => String(i.id) !== String(req.params.id));
    if (filtered.length === items.length) {
        return res.status(404).json({ error: 'Não encontrado' });
    }
    saveData(req.params.entity, filtered);
    res.status(204).end();
});

app.post('/api/upload', upload.single('file'), (req, res) => {
    if (!req.file) return res.status(400).json({ error: 'Nenhum arquivo enviado' });
    res.status(201).json({
        url: `/uploads/${req.file.filename}`,
        filename: req.file.filename,
    });
});

app.use((err, _req, res, _next) => {
    if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
        return res.status(413).json({ error: 'Arquivo muito grande (máx 8MB)' });
    }
    if (err && err.message === 'Extensão não permitida') {
        return res.status(400).json({ error: err.message });
    }
    console.error(err);
    res.status(500).json({ error: 'Erro interno' });
});

app.use('/uploads', express.static(UPLOAD_DIR));
app.use('/images', express.static(path.join(ROOT, 'images')));
app.use('/assets', express.static(path.join(ROOT, 'assets')));

app.get('/', (_req, res) => {
    res.sendFile(path.join(ROOT, 'index.html'));
});

app.get('/novo.html', (_req, res) => {
    res.sendFile(path.join(ROOT, 'novo.html'));
});

app.get('/:file', (req, res, next) => {
    const file = req.params.file;
    if (!/^[\w.-]+\.(html|css|js|ico|png|jpg|jpeg|svg)$/.test(file)) return next();
    const full = path.join(ROOT, file);
    if (!fs.existsSync(full)) return next();
    res.sendFile(full);
});

app.listen(PORT, () => {
    console.log(`Portfolio rodando em http://localhost:${PORT}`);
    console.log(`Admin em http://localhost:${PORT}/novo.html`);
});
