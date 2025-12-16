# Frontend - Sistema de Gestión de Rutinas de Gimnasio

Aplicación web desarrollada con React y Vite para la gestión de rutinas de entrenamiento.

## Requisitos Previos

- Node.js 18.0 o superior
- npm 9.0 o superior (incluido con Node.js)
- Backend ejecutándose (ver README del backend)

## Instalación

### 1. Instalar dependencias

```bash
npm install
```

## Primer inicio (recomendado)

Para probar la app con datos desde el primer arranque:

1) Levantar el backend y la base (ver README del backend)
2) (Opcional) Cargar datos de ejemplo en backend: `python seed.py`
3) Iniciar el frontend con `npm run dev`

## Configuración

### Configurar URL del backend

Crear un archivo `.env` en la raíz del proyecto frontend con el siguiente contenido:

Tip: podés copiar el ejemplo incluido y luego ajustar la URL si hace falta:

```bash
copy .env.example .env
```

```env
VITE_API_URL=http://127.0.0.1:8000
```

**Nota:** Si el backend está corriendo en otro puerto o host, ajustar la URL correspondientemente.

### Variables de entorno disponibles

- `VITE_API_URL`: URL base de la API del backend (por defecto: `http://127.0.0.1:8000`)

## Ejecución

### Modo desarrollo

```bash
npm run dev
```

La aplicación estará disponible en: **http://localhost:5173**

### Compilar para producción

```bash
npm run build
```

Los archivos compilados se generarán en la carpeta `dist/`.

### Previsualizar build de producción

```bash
npm run preview
```

## Tecnologías Utilizadas

- **React 19**: Librería para construir interfaces de usuario
- **Vite 7**: Build tool y dev server ultra-rápido
- **Material-UI (MUI) 5**: Biblioteca de componentes React
- **Axios**: Cliente HTTP para comunicación con el backend
- **@emotion/react & @emotion/styled**: CSS-in-JS (requerido por MUI)

## Estructura del Proyecto

```
frontend/
├── public/                     # Archivos estáticos
├── src/
│   ├── components/
│   │   ├── RutinasList.jsx    # Listado de rutinas con cards
│   │   ├── RutinaForm.jsx     # Formulario de creación/edición
│   │   └── RutinaDetail.jsx   # Vista detallada de rutina
│   ├── services/
│   │   └── api.js             # Cliente Axios y funciones de API
│   ├── App.jsx                # Componente principal con navegación
│   ├── main.jsx               # Punto de entrada de React
│   └── index.css              # Estilos globales
├── .env                        # Variables de entorno (NO versionar)
├── package.json                # Dependencias y scripts
├── vite.config.js              # Configuración de Vite
└── README.md                   # Este archivo
```

## Funcionalidades Implementadas

### 1. Listado de Rutinas
- Vista de todas las rutinas en formato de cards
- Muestra nombre, descripción, total de ejercicios y fecha de creación
- Acciones: Ver detalle, Editar, Eliminar

### UI/UX
- Modo claro/oscuro (toggle en la barra superior)

### 2. Búsqueda de Rutinas
- Búsqueda en tiempo real mientras se escribe
- Búsqueda por nombre (parcial, case-insensitive)
- Resultados dinámicos

### 3. Crear Rutina
- Formulario para crear nueva rutina
- Agregar múltiples ejercicios por día
- Campos: nombre, descripción, ejercicios
- Validación de campos requeridos
- Cada ejercicio incluye:
  - Nombre del ejercicio
  - Día de la semana (dropdown)
  - Series y repeticiones (números positivos)
  - Peso en kg (opcional)
  - Notas adicionales (opcional)

### 4. Editar Rutina
- Formulario pre-llenado con datos existentes
- Modificar nombre, descripción y ejercicios
- Agregar nuevos ejercicios
- Eliminar ejercicios existentes
- Reordenar ejercicios dentro de un día (subir/bajar)
- Validaciones al guardar

### 5. Ver Detalle
- Vista completa de la rutina
- Ejercicios organizados por día de la semana
- Solo muestra días que tienen ejercicios
- Información detallada de cada ejercicio
- Botones para editar o volver

### 6. Eliminar Rutina
- Confirmación antes de eliminar
- Feedback visual de éxito/error
- Actualización automática del listado

## Validaciones del Frontend

- Nombre de rutina obligatorio
- Al menos un ejercicio por rutina (recomendado)
- Nombre de ejercicio obligatorio
- Series y repeticiones deben ser números positivos
- Peso (si se proporciona) debe ser número no negativo
- Día de la semana debe seleccionarse de la lista

## Manejo de Estados

- **Loading states**: Muestra spinner durante peticiones
- **Error handling**: Alertas rojas para errores
- **Success feedback**: Alertas verdes para operaciones exitosas
- **Auto-dismiss**: Mensajes de éxito se ocultan automáticamente después de 3 segundos

## Scripts Disponibles

- `npm run dev`: Iniciar servidor de desarrollo
- `npm run build`: Compilar para producción
- `npm run preview`: Previsualizar build de producción
- `npm run lint`: Ejecutar ESLint para verificar código

## Notas de Desarrollo

- El proyecto usa React 19 con las últimas características
- Vite proporciona Hot Module Replacement (HMR) para desarrollo rápido
- Material-UI provee diseño responsive automático
- Las peticiones al backend usan Axios con configuración centralizada
- Los errores del backend se muestran directamente al usuario
- El estado se maneja con hooks de React (`useState`, `useEffect`)

## Mejoras Futuras (Opcionales)

- Paginación en el listado de rutinas
- Drag & drop para reordenar ejercicios
- Filtros adicionales (por día, por tipo de ejercicio)
- Exportar rutinas a PDF
- Calendario para planificar rutinas
- Autenticación de usuarios
- Duplicar rutinas existentes
- Estadísticas y gráficos

## Troubleshooting

### El frontend no se conecta al backend

- Verificar que el backend esté corriendo en el puerto 8000
- Revisar la variable `VITE_API_URL` en `.env`
- Verificar que no haya problemas de CORS (el backend ya tiene CORS habilitado)

### Cambios en .env no se reflejan

- Reiniciar el servidor de desarrollo (`Ctrl+C` y luego `npm run dev`)
- Las variables de entorno en Vite solo se cargan al inicio

### Errores de dependencias

```bash
# Limpiar node_modules y reinstalar (Linux/Mac)
rm -rf node_modules package-lock.json
npm install
```

En Windows PowerShell:

```powershell
Remove-Item -Recurse -Force node_modules, package-lock.json
npm install
```
