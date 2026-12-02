# YUDEI

Nacido como una rama de CuriDocs, YUDEI es una herramienta de gestión para proyectos de desarrollo de software. El nombre viene del concepto de una **llu**via **de ide**as:

Llu de i -> Estilizado -> Yudei

## Guía de instalación y ejecución

### Instalar dependencias

```
npm install
```

### Usar puerto no por defecto

Si se quiere usar un puerto propio, crear y modificar archivo .env basándose en .env.example
```
PORT=<puerto_escogido>
```

### Iniciar servidor

```
node server.js
http://localhost:<puerto_escogido> || http://localhost:3000 (por defecto)
```

### Almacenamiento persistente

Al iniciar, el servidor crea users.json y projects.json como arreglos vacíos si no existen. Los cambios de usuarios y proyectos se guardan en esos archivos; los cambios al catálogo de roles duran solo durante la sesión actual.