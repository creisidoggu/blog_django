# Blog (Django + React)

Proyecto de ejemplo: backend en Django (API REST) y frontend en React. Incluye autenticación, CRUD de posts, subida y recorte de imágenes, renderizado de Markdown, y soporte para modo claro/oscuro.

## Estructura principal
- `backend/` (o raíz del proyecto Django)
  - API Django REST (views, serializers, modelos, rutas)
  - Gestión de usuarios, recuperación de contraseña (modo desarrollo muestra enlace en consola)
- `frontend/`
  - Aplicación React (Vite / Create React App)
  - Componentes: Dashboard, Login, ForgotPassword, ImageCropModal, PostList, PostDetail, etc.

> Ruta de trabajo mostrada durante el desarrollo: `c:\xampp\htdocs\blog`

## Características
- Autenticación con token/session (login, logout).
- Login por usuario o por correo (campo único "usuario o correo").
- CRUD de posts con imagen (subida multipart/form-data).
- Modal de recorte de imagen usando `react-image-crop`.
- Renderizado de contenido Markdown con `react-markdown` (+ GFM).
- Toggle modo claro/oscuro que respeta la preferencia del sistema y guarda la elección en `localStorage`.
- Recuperación de contraseña: formulario para solicitar email (en desarrollo el enlace de reseteo se imprime en la consola de Django).

## Requisitos
- Python 3.8+
- Node.js 16+ (npm o yarn)
- XAMPP (si se usa para servir el backend / base de datos en local) — opcional

## Configuración - Backend (Django)
1. Crear y activar entorno virtual (Windows):
   - python -m venv env
   - env\Scripts\activate

2. Instalar dependencias:
   - pip install -r requirements.txt

3. Variables de entorno
   - Crear `.env` o exportar variables necesarias (SECRET_KEY, DEBUG, DATABASE_URL, EMAIL settings si aplica).
   - Asegurar CORS para el frontend (por ejemplo `http://localhost:5173` o el puerto que uses).

4. Migraciones y usuario admin:
   - python manage.py migrate
   - python manage.py createsuperuser

5. Ejecutar servidor de desarrollo:
   - python manage.py runserver 8000
   - API base por defecto: `http://localhost:8000/api` (ajustar en frontend si cambias puerto/host)

Notas:
- Si usas envío de emails en desarrollo, el backend puede estar configurado para imprimir el enlace de reseteo en la consola.

## Configuración - Frontend (React)
1. Entrar en el directorio:
   - cd frontend

2. Instalar dependencias:
   - npm install
   - (o) yarn

3. Ajustar URL de la API
   - Archivo donde se define la API base: `frontend/src/App.jsx` (const `API_URL = 'http://localhost:8000/api'`)
   - Asegúrate de que concuerde con tu backend.

4. Ejecutar en desarrollo:
   - npm run dev
   - (o) npm start / yarn start según la plantilla usada
   - Frontend por defecto en `http://localhost:5173` (Vite) o `http://localhost:3000` (CRA)

5. Build para producción:
   - npm run build

## Comentarios / Problemas comunes
- "No routes matched location '/forgot-password'": Añadir la ruta en `App.jsx`:
  - `<Route path="/forgot-password" element={<ForgotPassword />} />`
- Recorte de imagen (aspecto): usar `react-image-crop` correctamente pasando `onImageLoaded` para guardar la imagen DOM y usar `onComplete` con `pixelCrop` para dibujar el canvas. Evitar establecer alturas percentuales inválidas cuando el aspect < 1.
- Markdown no renderiza: usar `react-markdown` con `remark-gfm` (y opcionalmente `rehype-raw` si permites HTML) y renderizar `{post.content}` en `<ReactMarkdown>`.
- Login por usuario o correo: el formulario frontend envía un único campo (identificador). Si el backend espera `username` o `email` distintos, actualizar `AuthContext` para detectar si el identificador es un email y enviar el payload adecuado.

## Dependencias principales
- Backend
  - Django
  - Django REST Framework
  - django-cors-headers
- Frontend
  - react, react-dom, react-router-dom
  - react-image-crop
  - react-markdown, remark-gfm
  - tailwindcss (estilos)

## Desarrollo (concurrente)
Ejecutar backend y frontend simultáneamente en dos terminales:
- Terminal A (backend): activar virtualenv -> `python manage.py runserver 8000`
- Terminal B (frontend): `cd frontend` -> `npm run dev`

## Tests
- Backend: usar `python manage.py test` según tests disponibles.
- Frontend: ejecutar `npm test` si hay tests configurados.

## Contribuir
1. Crear branch feature/bugfix.
2. Hacer commits claros.
3. Pull request con descripción y pruebas realizadas.

## Licencia
MIT — ver archivo LICENSE si existe.

## Contacto / Notas finales
- Proyecto de ejemplo para uso local/educativo.
- Si encuentras errores concretos (ej. recorte de imagen, rutas React Router, renderizado Markdown), enviar el mensaje de error y el archivo relevante para diagnóstico.
