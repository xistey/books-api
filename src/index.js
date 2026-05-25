const express = require('express');
const cors = require('cors');
const db = require('./database');
const app = express();
const PORT = process.env.PORT || 3000;
app.use(cors()); app.use(express.json());

app.get('/books', (req, res) => {
  const items = db.prepare('SELECT * FROM books ORDER BY created_at DESC').all();
  res.json(items);
});

app.get('/books/:id', (req, res) => {
  const item = db.prepare('SELECT * FROM books WHERE id = ?').get(req.params.id);
  if (!item) return res.status(404).json({ error: 'Book not found' });
  res.json(item);
});

app.post('/books', (req, res) => {
  const vals = [req.body.title, req.body.author, req.body.year];
  if (!vals[0] || !vals[0].toString().trim() || !vals[1] || !vals[2]) {
    return res.status(400).json({ error: 'All fields are required' });
  }
  const result = db.prepare('INSERT INTO books (title, author, year) VALUES (?, ?, ?)').run(vals[0], vals[1], vals[2]);
  const item = db.prepare('SELECT * FROM books WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(item);
});

app.put('/books/:id', (req, res) => {
  const item = db.prepare('SELECT * FROM books WHERE id = ?').get(req.params.id);
  if (!item) return res.status(404).json({ error: 'Book not found' });
  const vals = [(req.body.title !== undefined ? req.body.title : item.title), (req.body.author !== undefined ? req.body.author : item.author), (req.body.year !== undefined ? req.body.year : item.year)];
  db.prepare("UPDATE books SET title = ?, author = ?, year = ?, updated_at = datetime('now') WHERE id = ?").run(vals[0], vals[1], vals[2], req.params.id);
  const updated = db.prepare('SELECT * FROM books WHERE id = ?').get(req.params.id);
  res.json(updated);
});

app.delete('/books/:id', (req, res) => {
  const result = db.prepare('DELETE FROM books WHERE id = ?').run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Book not found' });
  res.status(204).send();
});

app.listen(PORT, () => console.log(`books-api running on http://localhost:${PORT}`));
