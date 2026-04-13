const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();

// --- MIDDLEWARES ---
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// --- CONFIGURACIÓN DE BASE DE DATOS (LOCAL) ---
// Cambia estas credenciales si tu MySQL tiene contraseña
const dbConfig = {
    host: 'localhost',
    user: 'root',      // Usuario por defecto de XAMPP/Workbench
    password: '',      // Tu contraseña local
    database: 'DealerExoticos', 
    port: 3306,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
};

// Creamos un Pool para mayor estabilidad
const db = mysql.createPool(dbConfig);

// Verificar conexión al iniciar
db.getConnection((err, connection) => {
    if (err) {
        console.error('❌ ERROR: No se pudo conectar a MySQL Local.');
        console.error('Asegúrate de que XAMPP (MySQL) esté encendido.');
        console.error('Detalles:', err.message);
        return;
    }
    console.log('🏠 Conectado exitosamente a la base de datos LOCAL');
    connection.release();
});

// --- RUTAS DEL SISTEMA ---

// 1. Ruta de prueba
app.get('/', (req, res) => {
    res.send('🚀 Exotic Vault API Local funcionando');
});

// 2. LOGIN CORREGIDO
app.post('/login', (req, res) => {
    console.log("--- Intento de Login ---");
    const { correo, password } = req.body;

    if (!correo || !password) {
        return res.status(400).json({ auth: false, message: "Faltan datos" });
    }

    // Buscamos ignorando mayúsculas/minúsculas y espacios
    const query = 'SELECT * FROM usuarios WHERE LOWER(TRIM(correo)) = LOWER(TRIM(?)) AND password = ?';
    
    db.query(query, [correo, password], (err, results) => {
        if (err) {
            console.error("❌ Error SQL en Login:", err);
            return res.status(500).json({ auth: false, error: "Error en el servidor" });
        }
        
        if (results.length > 0) {
            console.log("✅ Acceso concedido a:", results[0].nombre);
            res.json({ 
                auth: true, 
                user: {
                    id: results[0].id,
                    nombre: results[0].nombre,
                    rol: results[0].rol
                } 
            });
        } else {
            console.log("❌ Credenciales incorrectas para:", correo);
            res.json({ auth: false, message: "Usuario o contraseña incorrectos" });
        }
    });
});

// 3. OBTENER AUTOS
app.get('/autos', (req, res) => {
    db.query('SELECT * FROM autos', (err, result) => {
        if (err) {
            console.error("❌ Error al traer autos:", err);
            return res.status(500).send(err);
        }
        res.json(result);
    });
});

// 4. AGREGAR AUTO (ADMIN)
app.post('/admin/nuevo-auto', (req, res) => {
    const { marca, modelo, precio, stock, imagen_url } = req.body;
    const query = 'INSERT INTO autos (marca, modelo, precio, stock, imagen_url) VALUES (?, ?, ?, ?, ?)';

    db.query(query, [marca, modelo, precio, stock, imagen_url], (err) => {
        if (err) {
            console.error("❌ Error al insertar auto:", err);
            return res.status(500).json({ error: "No se pudo agregar el auto" });
        }
        res.json({ message: "Vehículo registrado en el sistema" });
    });
});

// --- INICIO DEL SERVIDOR ---
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`\n******************************************`);
    console.log(`🚀 SERVIDOR EXOTIC VAULT ACTIVO`);
    console.log(`📍 URL: http://localhost:${PORT}`);
    console.log(`******************************************\n`);
});