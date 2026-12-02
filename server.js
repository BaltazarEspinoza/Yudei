const express = require('express');
const dotenv = require('dotenv');
const fs = require('node:fs/promises');
const path = require('node:path');

dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json({ limit: '2mb' }));

function isRecord(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isValidUsers(users) {
    return Array.isArray(users) && users.every(user =>
        isRecord(user) &&
        typeof user.id === 'string' &&
        typeof user.name === 'string' &&
        typeof user.email === 'string'
    );
}

function isValidProjects(projects) {
    return Array.isArray(projects) && projects.every(project =>
        isRecord(project) && typeof project.id === 'string'
    );
}

async function writeJsonFile(fileName, data) {
    const filePath = path.join(__dirname, fileName);
    const temporaryPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
    await fs.writeFile(temporaryPath, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
    await fs.rename(temporaryPath, filePath);
}

async function ensureJsonFile(fileName) {
    const filePath = path.join(__dirname, fileName);
    try {
        const file = await fs.open(filePath, 'wx');
        try {
            await file.writeFile('[]\n', 'utf8');
        } finally {
            await file.close();
        }
    } catch (error) {
        if (error.code !== 'EEXIST') throw error;
    }
}

app.get('/api/data', async (request, response) => {
    try {
        const [users, projects] = await Promise.all([
            fs.readFile(path.join(__dirname, 'users.json'), 'utf8').then(JSON.parse),
            fs.readFile(path.join(__dirname, 'projects.json'), 'utf8').then(JSON.parse)
        ]);
        response.json({ users, projects });
    } catch (error) {
        console.error('No se pudieron leer users.json o projects.json.', error);
        response.status(500).json({ error: 'No se pudieron leer los archivos JSON.' });
    }
});

app.put('/api/data', async (request, response) => {
    const { users, projects } = request.body || {};
    if (!isValidUsers(users) || !isValidProjects(projects)) {
        return response.status(400).json({ error: 'Los datos de usuarios o proyectos no tienen un formato válido.' });
    }

    try {
        await writeJsonFile('users.json', users);
        await writeJsonFile('projects.json', projects);
        response.json({ message: 'Datos guardados.' });
    } catch (error) {
        console.error('No se pudieron escribir users.json o projects.json.', error);
        response.status(500).json({ error: 'No se pudieron guardar los archivos JSON.' });
    }
});

app.use(express.static(__dirname));

async function startServer() {
    try {
        await Promise.all([
            ensureJsonFile('users.json'),
            ensureJsonFile('projects.json')
        ]);
        app.listen(port, () => {
            console.log(`Yudei está disponible en http://localhost:${port}`);
        });
    } catch (error) {
        console.error('No se pudieron inicializar los archivos JSON.', error);
        process.exitCode = 1;
    }
}

startServer();
