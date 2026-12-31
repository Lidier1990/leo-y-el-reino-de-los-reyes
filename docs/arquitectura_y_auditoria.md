# Edición Profesional `7.15` · Taller Real + Escoltas Post-Juego (Paloma y Belcebú por Separado)

> [!IMPORTANT]
> Tu archivo de producción [index.html](../index.html) **permanece intacto** (`R97`). Todas las mejoras —incluidos el **Taller Real** y las **Escoltas Post-Juego de Paloma y Belcebú**— están listas en [index_6_mundos_redisenados.html](../index.html), [index_mundo1_redisenado.html](../index.html) y en el paquete de repositorio [leo-reino-reyes-repo.zip](../index.html) *(basta recargar **`Cmd + R`** tu navegador)*.

> [!TIP]
> **Códigos rápidos de prueba en `SOBRE QR`**:
> - Escribe **`DISENO`** para desbloquear de golpe los **Mundos 1 al 6**.
> - Escribe **`MONEDAS`** *(o **`TIENDA`**)* para acreditar **`+400` monedas de prueba** y abrir el **Taller y Armario Real**.
> - Escribe **`ESCOLTA`** *(o **`POSTJUEGO`**)* para simular haber completado el juego por primera vez (`+200 🪙`) y probar de inmediato a **Paloma y Belcebú como escoltas contra enemigos**.
> - Escribe **`FINAL`** *(o **`CINE`**)* para abrir **al instante la nueva Cinemática Final en 4 Actos**.

---

## 1. Nuevos gráficos y texturas Pixel Art HD generados a medida

### Galería de Activos Pixel Art HD e Ilustración Cinemática

- **Acto I · La Estrella Real Restaurada**: `assets/cin_star_reforged_opt.jpg`
- **Mampostería Modular de Ladrillo (`80×80`)**: `assets/tex_stone_wall_opt.png`
- **Moldura Real en Bronce y Oro**: `assets/tex_stone_arch_opt.png`
- **Puerta Real Pixel Art HD a 3 Cortes (`96×172`)**: `assets/tex_royal_gate_opt.png`
- **Sprites de 9 Cuadros (Caminar y Saltar) de Paloma y Belcebú**: `assets/paloma_anim_9f.png`, `assets/belcebu_anim_9f.png`

---

## 2. Corrección de bloques traspasables y motor de Tiles 2D sin distorsión

| Problema visual / físico en tus capturas | Solución de ingeniería aplicada en `7.10` |
| :--- | :--- |
| **Textura gigante pixelada en techos anchos** (Captura 2: `wallArt655` se estiraba a `530 px` de ancho) | **Motor de Tiles 2D en grilla mundial fija (`80×80`)**: la nueva textura `tex_stone_wall` se repite en `X` e `Y` a proporción `1:1` sin estirarse jamás, tenga el bloque `32 px` o `600 px`, pre-entintada a la paleta de cada uno de los 6 mundos |
| **Bloques de piedra que Leo atravesaba caminando** (Captura 1: escalones del altar `2+2` sin `solidBlock`) | Todos los pedestales escalonados gruesos (`pl_r3_ped_step`, `pl_r3_ped_top`, `pl_r5_altar_plaza`, alas superiores de `M6`) son ahora **`solidBlock: true`** coronados con remate de césped o cornisa tallada: lo que parece piedra maciza **es** piedra maciza |
| **Ladrillos falsos tapando cuevas subterráneas** (`HD.drawTerrain` proyectaba `165 px` de muro bajo el suelo `y = 252`) | Las plazas sobre cuevas/bóvedas (`M2`, `M3`, `M6`) terminan limpiamente en `28 px` con **moldura inferior de bronce y piedra**, dejando las raíces, criptas y bóvedas 100% despejadas |
| **Orejas del gorro panda rozando dinteles** y géiseres atravesando roca | Todos los portones y galerías de puente subieron a **`78 px` de paso libre** (`5 px` sobre el sprite HD de `73 px` de Leo), y cada géiser de rescate sube ahora por un **pozo abierto de piedra con escotilla de madera** (`woodDeck`) |
| **Puertas vectoriales fuera de estilo / sobresaliendo de su torre** | **Nuevo sprite Pixel Art HD a 3 cortes (`96×172`)** con piedra tallada, hiedra, barrotes dorados sombreados y rombos engastados (`imageSmoothingEnabled = false`), pre-entintado a la paleta de cada Reino y enmarcado dentro del dintel de cada torre |

---

## 3. Animaciones dinámicas de las ayudas familiares

- **Cut-in diagonal estilo anime/arcade (`0.56 s`)**: Banda inclinada con líneas de velocidad en movimiento, entrada con rebote elástico, estrella giratoria y destello limpio.
- **🔨 Papá (`¡PUENTE MAESTRO!`)**: Salta en parábola al borde del barranco y **corre a través de los `500 px` construyendo los tablones progresivamente bajo sus pies en tiempo real**, soltando chispas doradas, astillas de madera y ondas de martillo antes de celebrar en la otra orilla.
- **🐾 Paloma (`¡OLFATO ESTELAR!`)**: Entra dando brincos, **excava a toda velocidad con oscilación *squash & stretch*** levantando terrones de tierra, hojas y un **haz de luz dorada vertical**, lanza el cristal numérico al aire y da una pirueta de alegría.
- **✨ Adri (`¡VISIÓN MÁGICA!`)**: **Levita sobre un círculo arcano** con 3 estrellas orbitando y **dispara rayos secuenciales de luz violeta-dorada** hacia cada escalón oculto, haciendo que aparezcan **uno por uno en cascada** con notas musicales ascendentes.
- **🐕 Belcebú (`¡ABRE EL PASADIZO!`)**: Se lanza al túnel dejando estelas de velocidad, **cruza bajo tierra como un cometa brillante con pulso de radar**, sale disparado dando un salto mortal sobre la palanca dorada con chispas de engranaje y abre el portón.

---

## 4. Nueva Gran Cinemática Final interactiva en 4 Actos (`GrandFinale710`)

1. **Acto I · *La Estrella Real Restaurada***: Panorámica HD de los 6 Reinos bajo la aurora mientras los **6 cristales numéricos vuelan en espiral desde Leo y su familia** hasta fundirse en la Estrella Real con fuegos artificiales.
2. **Acto II · *El Concilio de los Tres Reyes Magos***: Escena en el patio nevado del Castillo con **nieve cayendo en tiempo real a `60 FPS`**, retratos vivos de **Melchor, Gaspar y Baltasar**, mensaje emotivo de reconocimiento al trabajo en equipo familiar e insignia con el **total real de Estrellas y Monedas** logradas por Leo.
3. **Acto III · *El Cofre Secreto de Oriente***: **Cofre Real interactivo** latiendo con luz dorada en el centro para que Leo mismo lo toque y abra la sorpresa.
4. **Acto IV · *¡Noche de Reyes en Casa!***: Estallido de estrellas doradas y nieve sobre el árbol iluminado revelando el mensaje final (**`"¡Tu regalo te espera en el árbol de Navidad!"`**), con botones para repetir la cinemática o volver al mapa.

---

## 5. Homologación de muros de ladrillo, Almenas Jugables y Auditoría `7.13` (`120 Hz`)

| Categoría auditada en `Mundos 1–6` | Corrección aplicada en [worlds_1_to_6_geometry.json](../data/worlds_1_to_6_geometry.json) y [build_all_6_hd.js](../scripts/build_all_6_hd.js) | Resultado verificado |
| :--- | :--- | :--- |
| **Textura distinta en vigas y barras (`isArchBeam`)** | Todas las galerías de puente (`_lintel`), losas (`w4_p2_underslab`), techos de cueva (`w5_i2_canyon_roof`) y balcones (`w6_upper_west/east`) usan ahora **exactamente la misma textura de mampostería de ladrillo `80×80`** que las torres y muros, suprimiendo bordes negros internos para que los ladrillos se unan sin costuras y coronando las superficies caminables con césped | **100 % textura de ladrillo unificada** |
| **Propósito jugable real en cada galería ("Almenas del Puente")** | Mientras el puente está roto, la torre y la almena bloquean cualquier salto o planeo evasivo; **en cuanto Papá construye el puente**, Leo cruza al extremo derecho, sube por el **escalón guía (`_step`)** y camina sobre la **Almena de Ladrillo** para recoger **Estrellas (`w2_s3`, `w3_s3`, `w4_s4`, `w6_s3`), Corazones (`heart_1`, `w5_h1`, `w6_h1`, `w6_h2`) y tesoros de monedas** | **`13 / 13` almenas + techo de cañón `M5` 100 % jugables** |
| **Estrellas, monedas y plataformas sin solapamientos** | Reubicación de ítems atrapados en muros, acantilados al ras (`0 px`) y reserva espacial de todos los obstáculos antes de posicionar coleccionables | **`0` ítems en muros · `0` solapamientos** |
| **Alcanzabilidad total y antievasión (`120 Hz`)** | Simulación exhaustiva con las habilidades reales de cada mundo (`M1` salto simple; `M2–M6` progresivas) + auditoría contra evasión de los 51 mecanismos | **`244 / 244` ítems + `6 / 6` cofres alcanzados · `bypassCount: 0`** |

---

## 6. Nuevo Taller y Armario Real de Monedas (`RoyalShop714`)

- **Acceso inmediato**: Botón dorado **`👑 TALLER`** con aviso pulsante `¡NUEVO!` en la barra superior del **Mapa del Reino** (también al tocar el contador de monedas o desde el menú de **Pausa** en pleno nivel).
- **Acreditación en tiempo real**: Cada moneda, cofre (`+10`) o pasadizo secreto (`+15`) que Leo recoge se acredita al instante en su monedero real sin esperar a terminar el nivel.
- **Probador animado a `60 FPS` + 12 desbloqueables Pixel Art combinables**:
  - **👑 Tocados** (*Pluma del Bosque* `14 🪙`, *Lucero de Oriente* `28 🪙`, *Corona de los Tres Reyes* `50 🪙`).
  - **🧣 Capas y Guardián** (*Capa Real Escarlata* `18 🪙` y *Manto Astral Estelar* `36 🪙` con física de viento al correr/saltar, y *Hada Estrella Guardiana* `58 🪙`).
  - **✨ Estelas Mágicas** (*Polvo de Estrellas* `12 🪙`, *Ventisca de Reyes* `26 🪙`, *Cometa Arcoíris Real* `45 🪙`).
  - **🐾 Accesorios para Paloma y Belcebú** (*Cascabeles de Oro Real* `15 🪙`, *Coronitas de Escuderos* `32 🪙`, *Alitas de Pegaso* `52 🪙`), visibles tanto en juego como en combos, portada y cinemáticas.
  - **🐕 Escoltas Reales Post-Juego (`EscortAI715` — desbloqueadas al completar los 6 Mundos por primera vez)**:
    - **Se compran y activan/desactivan por separado** (`60 🪙` cada uno: puedes llevar solo a **Paloma**, solo a **Belcebú**, o a **ambos juntos** al volver a jugar cualquier nivel):
      - **Paloma · Escolta Guardiana**: trota y salta contigo por las plataformas, lanza un ladrido luminoso que **desarma escudos (`guardian`), derriba enemigos cercanos (incluidos voladores)** y atrae monedas cercanas hacia Leo.
      - **Belcebú · Escolta Relámpago**: se lanza en **salto acrobático relámpago** sobre los enemigos cercanos, rompiendo de un golpe hasta corazas dobles (`armored`) y activando `opensGate` + monedas de recompensa para Leo.
