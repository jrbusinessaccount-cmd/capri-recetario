# 002 Cocina guiada
Pedido (Justin, 23 dic 2026): miga de pan, técnica de apanado, cada instrucción con dibujo y movimiento, empezar por la mise en place, un paso por pantalla, fácil para personal sin experiencia, todas las preparaciones con su proceso, porchetta con su sazón.
## Aceptación
71 recetas pasan tools/revisar.py; ninguna pantalla se corta ni se monta a 320/390/980; publicar y editar siguen funcionando; un paso editado escoge su dibujo por el texto nuevo.
## Integraciones
Módulo que se conecta a la pantalla de cocina del POS: comparte el motor de escenas (tools/guia/guia.js), las tarjetas en JSON y el estándar. Hornos Rational: pendiente de la respuesta de Rational (inicio de 2027).
## Mejora, vacíos, conexiones
Mejora: modo rápido para quien ya sabe, seguir donde iba, diccionario, avisos de peligro. Vacíos que quedan: fotos propias de cada paso, prueba corta con firma del empleado, registro de temperaturas guardado, otros idiomas. Conexiones: pantalla de cocina, inventario (descontar la mise), costos.
