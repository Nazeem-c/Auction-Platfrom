import express from 'express';
import bodyParser from 'body-parser';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbPath = path.join(__dirname, 'db.json');

const app = express();
const PORT = 3001;



// Increased limit for base64 images - MUST BE AT THE TOP
app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ limit: '50mb', extended: true }));


// Middlewares for CORS
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PATCH, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

// Helper to read DB
const readDB = () => JSON.parse(fs.readFileSync(dbPath, 'utf-8'));
// Helper to write DB
const writeDB = (data) => fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));

// Generic routes
app.get('/:resource', (req, res) => {
  try {
    const db = readDB();
    const { resource } = req.params;
    if (!db[resource]) return res.status(404).send('Not found');
    res.json(db[resource]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.get('/:resource/:id', (req, res) => {
  try {
    const db = readDB();
    const { resource, id } = req.params;
    const item = Array.isArray(db[resource]) 
      ? db[resource].find(v => v.id === id)
      : db[resource]; // for single objects like auctionState
    if (!item) return res.status(404).send('Not found');
    res.json(item);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.put('/:resource', (req, res) => {
  try {
    const db = readDB();
    const { resource } = req.params;
    if (!Array.isArray(req.body)) return res.status(400).send('Expected an array for bulk update');
    db[resource] = req.body;
    writeDB(db);
    res.json(db[resource]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.post('/:resource', (req, res) => {
  try {
    const db = readDB();
    const { resource } = req.params;
    if (!Array.isArray(db[resource])) return res.status(400).send('Resource is not a list');
    const newItem = { ...req.body };
    db[resource].push(newItem);
    writeDB(db);
    res.status(201).json(newItem);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.patch('/:resource/:id', (req, res) => {
  try {
    const db = readDB();
    const { resource, id } = req.params;
    const list = db[resource];
    if (!Array.isArray(list)) return res.status(400).send('Resource is not a list');
    const index = list.findIndex(v => v.id === id);
    if (index === -1) return res.status(404).send('Not found');
    list[index] = { ...list[index], ...req.body };
    writeDB(db);
    res.json(list[index]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// Special case for single-object resources like auctionState and settings
app.patch('/:resource', (req, res) => {
  try {
    const db = readDB();
    const { resource } = req.params;
    if (Array.isArray(db[resource])) return res.status(400).send('Resource is a list, expected single object or id');
    db[resource] = { ...db[resource], ...req.body };
    writeDB(db);
    res.json(db[resource]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.delete('/:resource/:id', (req, res) => {
  try {
    const db = readDB();
    const { resource, id } = req.params;
    if (!Array.isArray(db[resource])) return res.status(400).send('Resource is not a list');
    db[resource] = db[resource].filter(v => v.id !== id);
    writeDB(db);
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('SERVER ERROR:', err);
  res.status(500).json({ error: err.message });
});

app.listen(PORT, () => {
  console.log(`Custom Server running at http://localhost:${PORT} (50MB limit)`);
});
