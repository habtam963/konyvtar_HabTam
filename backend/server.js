const express = require('express');
const mysql = require('mysql');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

const db = mysql.createConnection({
    host: 'localhost',
    port: 3307,
    user: 'root',
    password: '', 
    database: 'konyvtar'
});

db.connect((err) => {
    if (err) {
        console.error('Hiba az adatbázis csatlakozáskor:', err);
        return;
    }
    console.log('Sikeresen csatlakoztatva a MySQL adatbázishoz.');
});

app.get('/books', (req, res) => {
    const sql = 'SELECT * FROM konyvek';
    db.query(sql, (err, results) => {
        if (err) {
            console.error('Hiba a könyvek lekérdezésekor:', err);
            res.status(500).json({ error: 'Hiba a könyvek lekérdezésekor' });
            return;
        }
        res.json(results);
    });
});

app.post('/books', (req, res) => {
    const { title, author, year } = req.body;
    const sql = 'INSERT INTO konyvek (title, author, year) VALUES (?, ?, ?)';
    db.query(sql, [title, author, year], (err, result) => {
        if (err) {
            console.error('Hiba a könyv hozzáadásakor:', err);
            res.status(500).json({ error: 'Hiba a könyv hozzáadásakor' });
            return;
        }
        res.status(201).json({ message: 'Könyv sikeresen hozzáadva', bookId: result.insertId });
    });
});

app.delete('/books/:id', (req, res) => {
    const bookId = req.params.id;
    const sql = 'DELETE FROM konyvek WHERE id = ?';
    db.query(sql, [bookId], (err, result) => {
        if (err) {
            console.error('Hiba a könyv törlésekor:', err);
            res.status(500).json({ error: 'Hiba a könyv törlésekor' });
            return;
        }
        res.json({ message: 'Könyv sikeresen törölve' });
    });
});

const PORT = 3001;
app.listen(PORT, () => {
    console.log(`A szerver fut: http://localhost:${PORT}`);
});