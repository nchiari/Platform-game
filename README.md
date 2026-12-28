# Hibana · La última brasa

[**Jugar en el navegador**](https://nchiari.github.io/Platform-game/)

Una zorra blanca sube a la cima con la última brasa del valle. Cuando cambia de rumbo en pleno vuelo, su sombra sigue el salto que habría hecho. Una de las dos puede llegar a casa. La otra recuerda el camino.

## Cómo jugar

- Toca una plataforma para saltar. Mantén y desliza para ver la parábola antes de soltar. Para cancelar, desliza el dedo hasta la franja inferior y suelta. También puedes usar el ratón.
- Desde la segunda puerta, vuelve a pulsar en el aire para crear un apoyo de fuego. La brasa se recarga al aterrizar. Al apuntar a una plataforma alta, el arco dorado muestra la ruta que seguirías si vuelves a tocarla al llegar al punto más alto. Puedes activar **Pausa en saltos altos** para elegir el segundo destino sin prisa.
- Toca las campanas doradas con las patas. Desde la puerta 11, dirige el primer salto a una campana violeta y usa la brasa. Tu sombra seguirá el arco violeta y podrá tocarla.
- Reúne las 60 luces para desbloquear la tercera decisión final. En el mapa puedes repetir ascensos sin perder tu mejor puntuación.
- Recoge las tres luces de una puerta para leer una carta de tu hermano. Puedes releerla al abrir la puerta desde el mapa. Cada región guarda un recuerdo. Consigue sus 15 luces para leerlo desde el mapa.
- Si necesitas más tiempo, en pausa puedes reducir la velocidad al 70 %. El navegador guarda el último aterrizaje estable. Pulsa **Continuar** para volver a él. Empezar otra puerta sustituye esa partida y conserva tus marcas.

Puedes añadir el juego a la pantalla de inicio. Tras la primera carga completa, los cuatro escenarios y la música quedan disponibles sin conexión en navegadores compatibles con service workers.

## Desarrollo

El sitio se publica en Pages desde la raíz de la rama main. No hay compilación. Para ejecutarlo localmente usa `python3 -m http.server 4137 --bind 127.0.0.1`.

- `world.js` contiene las rutas, alturas y relatos.
- `engine.js` ejecuta la física a 120 pasos por segundo. El juego, la predicción y la sombra usan las mismas reglas de movimiento.
- `art.js` dibuja los personajes y escenarios interactivos en Canvas 2D.
- `game.js` controla la interfaz, el audio, las entradas y la persistencia.
- Actualiza la versión de la caché en `sw.js` cuando cambien recursos.

### Pruebas

Con Node 20 o posterior, ejecuta `node tests/routes.cjs` para comprobar los 20 niveles y las 60 luces. Para las pruebas de interacción, instala Playwright y Chromium, define CHROMIUM con la ruta al ejecutable y ejecuta `node tests/mobile.cjs` con el servidor local activo. Ejecuta también `node tests/campaign.cjs` para recorrer los veinte ascensos con toques de Chromium y el reloj de simulación controlado. Comprueba las luces, las cartas, los cuatro recuerdos y el final secreto. Usa `node tests/assist.cjs` para comprobar que puedes detener un salto alto, cancelar la puntería y retomarlo sin perder la brasa. Los tres scripts de navegador admiten una URL de despliegue como argumento.

### Recursos

Paisajes originales generados con OpenAI Image. Música instrumental original generada con Sound. Sprites y efectos generados en el código del juego. Pixelify Sans se distribuye con su [licencia OFL](FONT-LICENSE.txt).
