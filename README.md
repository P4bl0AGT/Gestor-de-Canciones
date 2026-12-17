# Gestor de Canciones

Aplicación web progresiva para organizar letras, acordes y listas de canciones. Permite preparar un repertorio y transponer los acordes durante los ensayos.

[Abrir la demo en GitHub Pages](https://p4bl0agt.github.io/Gestor-de-Canciones/)

## Funciones

- Edita canciones por secciones y alterna entre letra, acordes y vista mixta.
- Transpone acordes por semitonos, incluidos los acordes con bajo indicado por una barra, como `D/F#`.
- Ordena canciones en *setlists* y ajusta la transposición de cada canción dentro de una lista.
- Guarda los datos en el navegador y exporta o importa copias en JSON. Puedes copiar toda la biblioteca o una canción o lista por separado.

Los datos se guardan en ese navegador mediante `localStorage`. Usa la copia JSON para trasladarlos a otro equipo. La demo se puede usar sin conexión después de la primera carga completa y del registro del *service worker*.

## Ejecutar en local

Proyecto en React y TypeScript con Vite y Tailwind CSS. El flujo de despliegue del repositorio utiliza Node.js 20.

```bash
npm ci
npm run dev
```

Abre la dirección que indica Vite con la ruta `/Gestor-de-Canciones/`. Para comprobar la compilación de producción y el comportamiento sin conexión, usa la vista previa del build.

```bash
npm run build
npm run preview
```

## Publicación

El flujo de GitHub Actions compila la rama `main` y publica el resultado en `gh-pages`. La ruta base de Vite y el alcance del manifiesto corresponden a `/Gestor-de-Canciones/`.
