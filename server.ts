import express, { Request, Response } from 'express';
import cors from 'cors';

// Esto es para iniciar la app pero ignora el puerto x alguna razón
const app = express();
const PORT = 5500;

// esto es para permitir peticiones del frontend y parsear JSON
app.use(cors());
app.use(express.json());

// Esto seria la base de datos temporal y simulada
const proyectosDB = [
    { id: 1, nombre: 'Proyecto de SilvestreBot', estado: 'En Desarrollo', rol: 'Arquitecto' },
    { id: 2, nombre: 'App de Seguridad Agrícola con Drones', estado: 'Planificación', rol: 'Analista' }
];

const documentosDB = [
    { id: 101, proyectoId: 1, titulo: 'Diagramas físicos del proyecto', estado: 'Borrador', autor: 'Olga Sepúlveda' },
    { id: 102, proyectoId: 1, titulo: 'Documento de Arquitectura', estado: 'Aprobado', autor: 'Joaquin Ureta' },
    { id: 103, proyectoId: 2, titulo: 'Especificaciones del dron verde', estado: 'En Revisión', autor: 'Matías Bardeen' }
];

// Los grandiosos ENDPOINTS:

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
    console.log(`La aplicación se abre en: http://localhost:${PORT}`);
});