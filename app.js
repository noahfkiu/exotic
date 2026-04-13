const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// CONFIGURACIÓN DE TU BASE DE DATOS
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',      // Tu usuario de Workbench (normalmente root)
    password: '',      // Tu contraseña de Workbench
    database: 'DealerExoticos' // El nombre de la DB que creaste
});

db.connect(err => {
    if (err) throw err;
    console.log("Conectado a la base de datos MySQL");
});

// RUTA DE LOGIN
app.post('/login', (req, res) => {
    const { correo, password } = req.body;
    
    // IMPORTANTE: En producción usa contraseñas encriptadas. 
    // Aquí comparamos texto plano según tu SQL anterior.
    const query = 'SELECT * FROM usuarios WHERE correo = ? AND password = ?';
    
    db.query(query, [correo, password], (err, results) => {
        if (err) return res.status(500).send(err);
        
        if (results.length > 0) {
            res.json({ auth: true, user: results[0] });
        } else {
            res.json({ auth: false, message: "Credenciales incorrectas" });
        }
    });
});

// RUTA PARA OBTENER AUTOS
app.get('/autos', (req, res) => {
    db.query('SELECT * FROM autos', (err, results) => {
        if (err) throw err;
        res.json(results);
    });
});

app.listen(3000, () => {
    console.log("Servidor corriendo en http://localhost:3000");
});