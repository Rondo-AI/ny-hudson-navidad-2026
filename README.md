# Nueva York y Hudson Valley · Navidad 2026

Guía cifrada con AES-256-GCM. La clave viaja en el fragmento del enlace familiar y se usa en el navegador. No guardes en el repositorio la clave, el enlace completo ni la guía original.

Guarda la parte que sigue a `#k=` en un archivo privado fuera del repositorio. Usa Node.js para recuperar el original y volver a cifrarlo tras editarlo.

```sh
node build.mjs ../clave --extract > ../guia.html
node build.mjs ../clave ../guia.html
```

Publica únicamente el index.html cifrado. Conserva la clave para que sigan funcionando los enlaces.
