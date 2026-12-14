# Finpers PWA

Finpers es una aplicación web progresiva orientada a la
gestión de finanzas personales. Permite registrar ingresos,
gastos y metas de ahorro, consultar balances y administrar
movimientos financieros con o sin conexión a internet.

## Funcionalidades

- Dashboard con resumen financiero.
- Registro, edición y eliminación de gastos.
- Registro, edición y eliminación de ingresos.
- Administración de metas de ahorro.
- Consulta individual de gastos mediante un modal.
- Historial de gastos consultados recientemente.
- Instalación como aplicación independiente.
- Funcionamiento offline.
- Sincronización automática con MySQL.
- Notificaciones de conectividad y sincronización.
- Validación de datos en frontend y backend.

## Tecnologías utilizadas

### Frontend

- Vue 3 - Options API
- Vue Router
- Vite
- Tailwind CSS
- Vuetify
- Chart.js
- Fontsource - Nunito

### Backend

- PHP
- MySQL
- PDO
- API HTTP

### Tecnologías PWA

- Web App Manifest
- Service Worker
- Cache Storage
- LocalStorage
- IndexedDB
- Fetch API
- Promesas y async/await

## Arquitectura

Finpers utiliza una arquitectura Local First.

Los movimientos financieros se almacenan inicialmente
en LocalStorage, permitiendo utilizar la aplicación
sin conexión a internet.

Las operaciones pendientes se mantienen en una cola
de sincronización y se envían al servidor cuando
existe conectividad y el backend está disponible.

IndexedDB se utiliza para almacenar el historial
de gastos consultados recientemente.

MySQL proporciona la persistencia remota.

## Métodos HTTP

| Método | Funcionalidad |
|--------|---------------|
| GET | Consultar registros |
| POST | Crear registros |
| PUT | Actualizar registros |
| DELETE | Eliminar registros |

## Estructura del proyecto

    finpers-pwa/
    ├── public/
    │   ├── icons/
    │   ├── manifest.json
    │   └── sw.js
    ├── scripts/
    │   └── generate-precache.mjs
    ├── server/
    │   ├── api.php
    │   ├── connection.php
    │   ├── cors.php
    │   └── finpers_pwa.sql
    ├── src/
    │   ├── assets/
    │   ├── components/
    │   ├── plugins/
    │   ├── router/
    │   ├── services/
    │   └── views/
    ├── index.html
    └── package.json

## Requisitos de instalación

- Node.js 22.18.0 o una versión compatible posterior.
- npm.
- XAMPP con Apache y MySQL.
- Navegador compatible con PWA.

## Configuración

### 1. Instalar dependencias

```bash
npm ci
```

### 2. Configurar el backend

Ubicar el proyecto dentro del directorio servido
por Apache.

Iniciar Apache y MySQL desde XAMPP.

Importar el archivo `server/finpers_pwa.sql`
mediante phpMyAdmin.

Verificar las credenciales de conexión en
`server/connection.php`.

Configurar la dirección del backend en
`src/services/apiService.js` según la ubicación
del proyecto dentro de Apache.

### 3. Ejecutar en desarrollo

```bash
npm run dev
```

### 4. Generar y probar la PWA

```bash
npm run build
npm run preview
```

Ingresar a:

http://localhost:4173

El proceso postbuild genera automáticamente
el listado de recursos que serán almacenados
por el Service Worker durante el precaching.

Se recomienda utilizar el modo preview para
comprobar las funcionalidades PWA.

## Funcionamiento offline

El Service Worker almacena los recursos esenciales
de la aplicación durante su instalación.

También implementa una estrategia de cacheo dinámico
para determinados recursos solicitados posteriormente.

Los movimientos financieros pueden crearse, editarse
y eliminarse sin conexión.

Al recuperar la conectividad, las operaciones
pendientes se sincronizan con el servidor.

## Comprobación de funcionalidades

Desde las herramientas de desarrollo del navegador
es posible inspeccionar:

- Web App Manifest.
- Service Worker.
- Cache Storage.
- LocalStorage.
- IndexedDB.
- Peticiones HTTP mediante Network.

Para comprobar el funcionamiento offline, cargar
inicialmente la aplicación con conexión y esperar
la activación del Service Worker.

Posteriormente, desactivar la conexión y realizar
operaciones sobre los registros financieros.

Al recuperar la conexión, verificar que los cambios
se reflejen en MySQL.

## Calidad del código

Comprobar el código mediante ESLint:

```bash
npm run lint
```

Aplicar formato mediante Prettier:

```bash
npm run format
```

## Alcance y limitaciones

El proyecto está destinado a una demostración
académica en un entorno local.

No incluye autenticación de usuarios ni aislamiento
de registros financieros por cuenta.

Requiere medidas adicionales de seguridad y
configuración para un despliegue público.

## Autor

Alejandro Rivera

Desarrollo Web - Escuela Da Vinci
Proyecto académico - PWA - 2026