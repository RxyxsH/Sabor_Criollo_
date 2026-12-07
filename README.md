# Sabor Criollo Restaurant — versión estática (GitHub Pages)

Demo funcional en **HTML + CSS + JavaScript + imágenes**, sin PHP ni MySQL.
Los datos (carrito, pedidos, reservas, clientes, consultas, usuarios) se guardan en el **localStorage del navegador** del visitante, por eso cada persona ve sus propios datos.

## Cómo publicarla en GitHub Pages
1. Crea un repositorio en GitHub (p. ej. `sabor-criollo`).
2. Sube TODO el contenido de esta carpeta (`index.html`, `css/`, `js/`, `img/`, `.nojekyll`…). Con git:
   `git init && git add . && git commit -m "Sabor Criollo" && git branch -M main && git remote add origin <URL> && git push -u origin main`
3. En GitHub: **Settings → Pages → Build and deployment → Deploy from a branch → main / (root) → Save**.
4. En 1–2 minutos estará en `https://TU-USUARIO.github.io/sabor-criollo/`.

## Probar en local
Abre `index.html` con la extensión Live Server de Visual Studio Code, o ejecuta `python -m http.server` en esta carpeta.

## Cuenta de demostración
- Administrador: `admin@saborcriollo.pe` / `Admin123!` → entra a `admin.html` (CRUD de productos y categorías, pedidos, reservas, clientes, consultas).
- Cualquier usuario puede registrarse (se guarda en su navegador).
- En el panel, "Restablecer demo" vuelve a los datos iniciales.

## Qué incluye
Inicio, Menú (filtros, búsqueda, detalle), Galería (lightbox), Nosotros, Contacto, Reservas (mesas libres por fecha/hora), Carrito + pedido (IGV 18 %), Login/Registro con validación JS, Panel admin.

## Limitaciones (es una demo)
- No hay base de datos real ni servidor: las contraseñas se guardan con hash SHA-256 solo de forma demostrativa.
- La versión completa con PHP + MySQL (requerida por la rúbrica) está en el proyecto `sabor-criollo`.
- Reemplaza las fotos de `img/` por fotos libres (Unsplash/Pexels) con los mismos nombres y cita al autor en la galería.
