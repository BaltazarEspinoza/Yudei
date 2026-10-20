import express, { Request, Response } from 'express';
import cors from 'cors';

// Inicialización de la aplicación
const app = express();
const PORT = 3000;

// Middleware para permitir peticiones del frontend (CORS) y parsear JSON
app.use(cors());
app.use(express.json());

// --- BASE DE DATOS SIMULADA (Mocks) ---
const proyectosDB = [
    { id: 1, nombre: 'PEC - Sistema de Gestión Documental', estado: 'En Desarrollo', rol: 'Arquitecto' },
    { id: 2, nombre: 'App de Seguridad Agrícola con Drones', estado: 'Planificación', rol: 'Analista' }
];

const documentosDB = [
    { id: 101, proyectoId: 1, titulo: 'DER Simplificado', estado: 'Borrador', autor: 'Juan Pérez' },
    { id: 102, proyectoId: 1, titulo: 'Documento de Arquitectura', estado: 'Aprobado', autor: 'Ana Gómez' },
    { id: 103, proyectoId: 2, titulo: 'Especificación de Cámaras Térmicas', estado: 'En Revisión', autor: 'Luis Tapia' }
];

// --- ENDPOINTS (2 VISTAS DEL BACKEND) ---

// Endpoint 1: Obtener todos los proyectos (Alimenta la Vista 1)
app.get('/api/proyectos', (req: Request, res: Response) => {
    console.log('[GET] Solicitud recibida en /api/proyectos');
    res.status(200).json(proyectosDB);
});

// Endpoint 2: Obtener documentos de un proyecto específico (Alimenta la Vista 2)
app.get('/api/proyectos/:proyectoId/documentos', (req: Request, res: Response) => {
    const proyectoId = parseInt(req.params.proyectoId as string, 10);
    console.log(`[GET] Solicitud recibida en /api/proyectos/${proyectoId}/documentos`);
    
    const documentosFiltrados = documentosDB.filter(doc => doc.proyectoId === proyectoId);
    res.status(200).json(documentosFiltrados);
});

// Levantar el servidor
app.listen(PORT, () => {
    console.log(`🚀 Servidor Backend corriendo exitosamente en http://localhost:${PORT}`);
});