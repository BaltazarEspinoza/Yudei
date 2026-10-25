import express, { Request, Response } from 'express';
import cors from 'cors';

// Esto es para iniciar la app pero ignora el puerto x alguna razón
const app = express();
const PORT = 3000;

// esto es para permitir peticiones del frontend y parsear JSON
app.use(cors());
app.use(express.json());

// Esto seria la base de datos temporal y simulada
const proyectosDB = [
    { id: 1, nombre: 'Yudei: La mejor página para organizar proyectos', estado: 'En Desarrollo', rol: 'Arquitecto' },
    { id: 2, nombre: 'Aplicación de ajedrez', estado: 'Planificación', rol: 'Analista' },
    { id: 3, nombre: 'Simulador de Topologías de Red OSPF', estado: 'Completado', rol: 'Desarrollador' },
    { id: 4, nombre: 'Silvestre Bot', estado: 'En Pruebas', rol: 'Tester' },
    { id: 5, nombre: 'Simulador de Catán', estado: 'En Desarrollo', rol: 'Líder de Proyecto' },
    { id: 6, nombre: 'Universidad de Talca 2: la secuela', estado: 'Planificación', rol: 'Analista' }
];

const documentosDB = [
    // Documentos de los primeros proyectos
    { id: 101, proyectoId: 1, titulo: 'Diagrama de clases', estado: 'Borrador', autor: 'Pol Coussy' },
    { id: 102, proyectoId: 1, titulo: 'Diagrama de secuencias', estado: 'Aprobado', autor: 'Baltasar Espinoza' },
    { id: 103, proyectoId: 1, titulo: 'Arquitectura física', estado: 'En Revisión', autor: 'Antonio Riquelme' },
    { id: 104, proyectoId: 1, titulo: 'Arquitectura lógica', estado: 'Aprobado', autor: 'Agustín Rojo' },
    { id: 105, proyectoId: 2, titulo: 'Casos de Prueba - Pasarela de Pago', estado: 'En Revisión', autor: 'Olga Sepúlveda' },
    { id: 106, proyectoId: 2, titulo: 'Diagrama Entidad-Relación (BD)', estado: 'Borrador', autor: 'Samanta Leiva' },
    { id: 106, proyectoId: 3, titulo: 'Diagrama Entidad-Relación (BD)', estado: 'Borrador', autor: 'Rebbecca Yarros' }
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