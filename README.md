# 👑 Leo y el Reino de los Reyes · Edición Profesional 7.16

Juego de plataformas 2D, exploración matemática y cooperación familiar diseñado a medida para **Leo**, con **6 Mundos completos**, **4 compañeros invocables** (*Papá, Adri, Paloma y Belcebú*), **Taller y Armario Real** con cosméticos y **Escoltas Post-Juego** (*Paloma y Belcebú con animaciones de 9 cuadros al caminar y saltar*), **búsqueda del tesoro física en casa por sobres/códigos QR** y **Gran Cinemática Final interactiva en 4 Actos**.

---

## 🌐Cómo publicar en GitHub y GitHub Pages

El juego es **100 % autónomo (Zero-Dependencies Single-File HTML)**: todos los gráficos Pixel Art HD, tiras de animación, música sintetizada, física a `120 Hz` y niveles están integrados dentro de `index.html`.

1. Sube todos los archivos de esta carpeta a la raíz de un repositorio en **GitHub**.
2. En tu repositorio ve a **Settings → Pages**:
   - **Opción A (Automática por Actions)**: en *Source* elige **GitHub Actions** (ya incluye `.github/workflows/deploy-pages.yml`).
   - **Opción B (Directa desde rama)**: en *Source* elige **Deploy from a branch** → rama `main` / carpeta `/(root)` (ya incluye `.nojekyll`).
3. En menos de 1 minuto tendrás el enlace público `https://<tu-usuario>.github.io/<tu-repo>/` listo para abrir en computadora, iPad o celular.

---

## ✉️ Códigos de los Sobres QR (Búsqueda del Tesoro en Casa)

Dentro del menú **`SOBRE QR`** del Mapa del Reino:

| Mundo | Nombre del Reino | Guía Real | Reto Matemático | Código del Sobre | Ubicación física sugerida |
| :---: | :--- | :--- | :--- | :---: | :--- |
| **1** | Valle de los Números | Melchor | Sumas iniciales (`1+1`, `2+2`, `3+3`, `4+4`) | `INICIO1` *(abierto)* | Punto de partida |
| **2** | Bosque de las Sumas | Gaspar | Sumas en el bosque (`2+3`, `3+4`, `3+5`, `4+5`) | **`BOSQUE2`** | Habitación / cerca de la almohada |
| **3** | Laberinto de Enigmas | Baltasar | Restas y secuencia de runas (`5−2`, `9−3`, `12−3`) | **`ENIGMA3`** | El librero de cuentos |
| **4** | Torre del Conocimiento | Los Tres Reyes | Divisiones y prismas de luz (`8÷4`, `9÷3`, `16÷4`) | **`TORRE4`** | Cerca del espejo |
| **5** | Camino del Explorador | Gaspar | Multiplicaciones (`2×4`, `3×4`, `3×5`) | **`CAMINO5`** | La cocina |
| **6** | Castillo Perseverancia | Los Tres Reyes | Síntesis real (`7×2`, `9×2`, prismas y corona) | **`CASTILLO6`** | El zapatero |

### Códigos especiales de prueba (en `SOBRE QR`)
- **`REINO100`** *(o `PRUEBA` / `TODO100`)*: **desbloqueo maestro al 100 %** — activa y completa los **6 niveles** (5 estrellas + los 4 compañeros), habilita el **Post-Juego**, desbloquea los **14 artículos del Taller Real** (incluidas las escoltas de **Paloma** y **Belcebú**) y suma **`+500` monedas**. *(También funciona por URL: `?qr=REINO100`).*
- **`DISENO`** *(o `ADMIN`)*: desbloquea instantáneamente los **Mundos 1 al 6**.
- **`MONEDAS`** *(o `TIENDA`)*: acredita **`+400` monedas de prueba** y abre el **Taller y Armario Real**.
- **`ESCOLTA`** *(o `POSTJUEGO`)*: activa el modo **Post-Juego** + **`+200` monedas** y abre la pestaña **`🐕 Escoltas`** para reclutar a **Paloma** y **Belcebú** por separado.
- **`FINAL`** *(o `CINE`)*: lanza directamente la **Gran Cinemática Final de Noche de Reyes (4 Actos)**.

---

## 📁 Estructura del Repositorio

```text
leo-reino-reyes/
├── index.html                           # Juego completo autónomo listo para jugar/publicar (7.16)
├── graybox_6_mundos.html                # Visor técnico interactivo de niveles (Mundos 1–6)
├── .nojekyll                            # Desactiva Jekyll en GitHub Pages
├── .gitignore                           # Exclusión de archivos temporales del sistema
├── .github/workflows/deploy-pages.yml   # Despliegue automático opcional en GitHub Pages
├── data/
│   ├── worlds_1_to_6_geometry.json      # Geometría sellada y verificada de los 6 mundos
│   ├── world1_geometry.json             # Geometría individual del Mundo 1
│   └── base_worlds_1_to_6.json          # Geometría base de entrada
├── assets/
│   ├── paloma_anim_9f.png               # Tira Pixel Art HD de 9 cuadros (caminar/saltar/excavar) de Paloma
│   ├── belcebu_anim_9f.png              # Tira Pixel Art HD de 9 cuadros (caminar/saltar/galope) de Belcebú
│   ├── icon_coin.png                    # Icono de Moneda Real Dorada en Pixel Art (36x36)
│   ├── tex_stone_wall_opt.png           # Mampostería modular Pixel Art 80x80 sin costuras
│   ├── tex_stone_arch_opt.png           # Moldura real en bronce y oro
│   ├── tex_royal_gate_opt.png           # Puerta Real Pixel Art HD a 3 cortes
│   └── cin_star_reforged_opt.jpg        # Ilustración HD del Acto I de la Cinemática Final
├── docs/
│   ├── LEO_Biblia_diseno_niveles.docx   # Biblia original de diseño de niveles
│   └── arquitectura_y_auditoria.md      # Documentación técnica, almenas jugables y auditoría 120 Hz
└── scripts/                             # Suite reproducible de compilación, sprites y auditoría QA
    ├── build_sealed_6_worlds.js
    ├── build_all_6_hd.js
    ├── build_graybox_6.js
    ├── build_pet_sheets_9f.js
    ├── royal_shop_714.js
    ├── sprite_lib.js
    ├── validate_all_6_worlds.js
    ├── audit_no_bypass.js
    └── audit_spatial_and_reachability.js
```

---

## ✅ Verificación de Calidad (`120 Hz`)

```bash
/usr/bin/osascript -l JavaScript scripts/validate_all_6_worlds.js
/usr/bin/osascript -l JavaScript scripts/audit_no_bypass.js
/usr/bin/osascript -l JavaScript scripts/audit_spatial_and_reachability.js
```
