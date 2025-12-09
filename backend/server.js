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
    const { cim, szerzo, mufaj } = req.body;
    const sql = 'INSERT INTO konyvek (cim, szerzo, mufaj) VALUES (?, ?, ?)';
    db.query(sql, [cim, szerzo, mufaj], (err, result) => {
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
    // Először töröljük a kapcsolódó rekordokat a konyvek_kolcsonzes táblából
    const deleteRelations = 'DELETE FROM konyvek_kolcsonzes WHERE konyv_id = ?';
    db.query(deleteRelations, [bookId], (err) => {
        if (err) {
            console.error('Hiba a kapcsolódó kölcsönzések törlésekor:', err);
            res.status(500).json({ error: 'Hiba a kapcsolódó kölcsönzések törlésekor' });
            return;
        }
        // Ezután töröljük magát a könyvet
        const deleteBook = 'DELETE FROM konyvek WHERE konyv_id = ?';
        db.query(deleteBook, [bookId], (err, result) => {
            if (err) {
                console.error('Hiba a könyv törlésekor:', err);
                res.status(500).json({ error: 'Hiba a könyv törlésekor' });
                return;
            }
            res.json({ message: 'Könyv sikeresen törölve' });
        });
    });
});

const PORT = 3001;
app.listen(PORT, () => {
    console.log(`A szerver fut: http://localhost:${PORT}`);
});