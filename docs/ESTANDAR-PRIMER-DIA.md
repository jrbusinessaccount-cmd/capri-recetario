# El estándar del primer día (23 dic 2026)
Justin: "all of our menus, everything going out needs to be as clean as possible in one standard format, super easy to read, and built in a way that ... young kids can come and work for their first time and be able to understand what to do."
Vale para recetas, fichas, hojas de preparación, menús, pantallas de cocina y aplicaciones.

## Las 12 reglas
1. **Se entiende el primer día.** Si alguien que nunca ha trabajado en cocina no sabe qué hacer, está mal escrito.
2. **Primero la mise en place.** Manos, ingredientes con su cantidad y utensilios, para marcar uno por uno.
3. **Una sola acción por pantalla o renglón.** Empieza con el verbo: corte, pese, mezcle. Los detalles van debajo, más pequeños.
4. **Cada paso tiene su dibujo o foto, y se mueve.** El dibujo muestra ESE paso. Se apaga solo si el teléfono pide menos movimiento.
5. **Cantidades en gramos enteros, siempre.** Nada de "al gusto". Si se cambia la cantidad, el paso muestra la cantidad ajustada.
6. **Se sabe cuándo está listo.** Tiempo Y señal: dorado, 74 °C en el centro, liso.
7. **Lo crítico va en rojo y detiene.** Temperatura o pH: no siga hasta que llegue.
8. **Lo que quema o corta avisa** en el mismo paso.
9. **Todo lo que se hace en la casa tiene su tarjeta,** enlazada donde se usa. Lo que se compra listo lo dice.
10. **Las palabras de cocina se tocan y se explican.**
11. **Un solo estilo: papel y tinta.** Fondo crema #FDF8F0, letra #1C1A18, el color de la marca solo como acento, Space Grotesk y DM Sans, un solo botón principal. Letra oscura sobre fondo claro: se lee mejor con buena y con poca luz.
12. **Nada se corta, se monta ni se aprieta** a 320, 390 y 980 px. Letra de 18 px o más en la cocina, botones de 56 px o más.

## Regla fija para cada receta nueva (26 dic 2026)
Justin: "as we build recipes, that should be a standard rule." Nadie tiene que pedirlo: toda receta nueva sale completa desde el primer día.
- Dibujo en tinta para cada paso, el que muestra ESE paso, y con movimiento. Mientras falta el dibujo, va la escena animada; nunca un paso vacío.
- Panel del horno en cada paso del Rational: modo, humedad, temperatura y tiempo, o el programa con su nombre.
- Gramos enteros y cantidades normales (13 g, 150 g). Nunca decimales.
- Temporizador, punto crítico, porqué, alérgenos, utensilios y tarjetas enlazadas.
- Restaurante (`rest`: goat, capri o joes) para que caiga en su sección, y dibujo de portada (`cov`).
- Si es un menú: calculadora de personas (`menu`) y plan de trabajo contado hacia atrás desde la hora de servir.

## Cómo se revisa
`python3 tools/revisar.py` revisa cada receta y falla si falta algo (tiempo, porqué, punto crítico, utensilios, enlace, dibujo, cantidad). Se corre antes de publicar. Después, las pruebas de pantalla en los tres tamaños.
