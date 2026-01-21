const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');

// Database Configuration
const connectionString = 'postgresql://neondb_owner:npg_okVZpCt5cxf3@ep-sparkling-silence-ahrzbcm8-pooler.c-3.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require';
const pool = new Pool({
    connectionString,
});

// Initialize Database Tables
async function initDB() {
    const client = await pool.connect();
    try {
        await client.query(`
            CREATE TABLE IF NOT EXISTS users (
                id SERIAL PRIMARY KEY,
                username VARCHAR(50) UNIQUE NOT NULL,
                email VARCHAR(255) UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);
        await client.query(`
            CREATE TABLE IF NOT EXISTS user_songs (
                id SERIAL PRIMARY KEY,
                user_id INTEGER REFERENCES users(id),
                title VARCHAR(255) NOT NULL,
                artist VARCHAR(255),
                url TEXT,
                thumbnail TEXT,
                duration VARCHAR(50),
                source VARCHAR(50) DEFAULT 'local',
                video_id VARCHAR(50),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);
        console.log("Database tables verified/created.");
    } catch (err) {
        console.error("Database initialization error:", err);
    } finally {
        client.release();
    }
}

function createWindow() {
    const mainWindow = new BrowserWindow({
        width: 1280,
        height: 800,
        minWidth: 800,
        minHeight: 600,
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false, // temporarily disabled to fix bridge issues
            sandbox: false,
            preload: path.join(__dirname, 'preload.js')
        },
        autoHideMenuBar: true,
        backgroundColor: '#0f172a',
        icon: path.join(__dirname, 'icon.png')
    });

    // Start with Login Page
    mainWindow.loadFile('index.html');
}

app.whenReady().then(() => {
    initDB(); // Initialize DB connection
    createWindow();

    app.on('activate', function () {
        if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
});

app.on('window-all-closed', function () {
    if (process.platform !== 'darwin') app.quit();
});

// ----------------------
// IPC Handlers for Auth & DB
// ----------------------

// Login Handler
ipcMain.handle('auth:login', async (event, { email, password }) => {
    const client = await pool.connect();
    try {
        const res = await client.query('SELECT * FROM users WHERE email = $1', [email]);
        if (res.rows.length > 0) {
            const user = res.rows[0];
            const match = await bcrypt.compare(password, user.password_hash);
            if (match) {
                return { success: true, user: { id: user.id, username: user.username, email: user.email } };
            }
        }
        return { success: false, error: 'Invalid credentials' };
    } catch (err) {
        console.error('Login error:', err);
        return { success: false, error: 'Database error' };
    } finally {
        client.release();
    }
});

// Signup Handler
ipcMain.handle('auth:signup', async (event, { username, email, password }) => {
    const client = await pool.connect();
    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const res = await client.query(
            'INSERT INTO users (username, email, password_hash) VALUES ($1, $2, $3) RETURNING id, username, email',
            [username, email, hashedPassword]
        );
        return { success: true, user: res.rows[0] };
    } catch (err) {
        console.error('Signup error:', err);
        if (err.code === '23505') { // Unique violation
            return { success: false, error: 'Username or Email already exists' };
        }
        return { success: false, error: 'Database error' };
    } finally {
        client.release();
    }
});

ipcMain.handle('songs:save', async (event, { userId, title, artist, url, thumbnail, duration, source, videoId }) => {
    const client = await pool.connect();
    try {
        await client.query(
            'INSERT INTO user_songs (user_id, title, artist, url, thumbnail, duration, source, video_id) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)',
            [userId, title, artist, url, thumbnail, duration, source, videoId]
        );
        return { success: true };
    } catch (err) {
        console.error('Save song error:', err);
        return { success: false, error: err.message };
    } finally {
        client.release();
    }
});

// Get Community/User Songs
ipcMain.handle('songs:getAll', async (event) => {
    const client = await pool.connect();
    try {
        // Fetch all songs with uploader info
        const res = await client.query(`
            SELECT s.*, u.username 
            FROM user_songs s 
            JOIN users u ON s.user_id = u.id 
            ORDER BY s.created_at DESC LIMIT 50
        `);
        return { success: true, songs: res.rows };
    } catch (err) {
        console.error('Get songs error:', err);
        return { success: false, error: err.message };
    } finally {
        client.release();
    }
});
