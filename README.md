# La Academia del Bit

Arcade de Circuitos Lógicos con 19 minijuegos, 152 rangos y una ruta de 26 retos para el semestral. El progreso se guarda en el navegador.

[Juega en GitHub Pages](https://natch1623.github.io/academia-del-bit/) · [Taller de diseño JK](https://natch1623.github.io/academia-del-bit/#jugar/taller-jk/1)

## Desarrollo local

Usa Node.js 24 y npm. Para servir el sitio localmente, también puedes usar Python 3.

```sh
npm ci
npm run build
python -m http.server 8080 --directory dist
```

Abre [localhost:8080](http://localhost:8080). La interfaz React está en `src/` y los minijuegos están en `dist/mechanicas/`. GitHub Actions compila y publica el contenido de `dist/` cuando se integra un cambio en `main`.
