# Lotus Bloom — Web 3D

Conversión web inspirada en `lotus_bloom.py`: escena nocturna, luna, montañas, agua animada, luciérnagas y flores de loto 3D que se abren.

## Ejecutar localmente
1. Instala Node.js.
2. En esta carpeta ejecuta:
   ```bash
   npm install
   npm run dev
   ```
3. Abre la URL local que muestra Vite.

## Publicar en GitHub + Vercel
1. Sube todos los archivos de esta carpeta a un repositorio de GitHub.
2. En Vercel, importa ese repositorio.
3. Framework: Vite; Build Command: `npm run build`; Output Directory: `dist`.
4. Pulsa Deploy.

La escena usa Three.js desde CDN, por lo que requiere conexión a internet para cargar la librería y la fuente. La animación está recreada como geometría 3D web; no es una ejecución directa de Pygame/NumPy.
