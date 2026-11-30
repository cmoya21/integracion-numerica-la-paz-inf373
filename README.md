# Integración numérica en La Paz

INF 373 · Métodos Numéricos. Trabajo individual de Carlos Angel Moya Choque. Ejercicios 19 y 23 de la guía.

Abra `index.html` en un navegador. También puede servir la carpeta con `python -m http.server 8000` y abrir http://localhost:8000. Funciona sin bibliotecas externas.

## Uso

Seleccione un problema y un método. Edite los pares de datos, o los límites y el número de subintervalos en los ejercicios con función. Pulse **Calcular integral**. La tabla muestra el factor normalizado por h y el aporte de cada nodo. Para entradas propias use el punto decimal y un par por línea.

- Vehículo. La velocidad se mide en mi/h y el tiempo en segundos. Se divide la integral por 3600 para obtener millas. Para siete intervalos se ofrece Simpson combinado, con 1/3 sobre los primeros cuatro y 3/8 sobre los últimos tres. Las lecturas son didácticas.
- Tubería. Se integra el área de cada anillo multiplicada por su velocidad. El caudal exacto para el radio completo es 49π/12 in³/s. Para comparar los tres métodos con la misma malla use n=12.
- Verificación. Integre x² en [0,2]. Compare n=4 con n=8 y compruebe la exactitud de Simpson 3/8 con n=6.
- Datos propios. La aplicación comprueba las dos columnas, los valores finitos, el orden, la uniformidad del paso y la compatibilidad del método.

## Pruebas

Ejecute `node --test pruebas.cjs` con Node 20 o posterior. Los ensayos comprueban resultados, conversiones, condiciones de las reglas y errores de entrada. La salida de la ejecución está en `evidencia.txt`.

## Publicación en GitHub Pages

El sitio es estático. La rama con estos archivos en la raíz se publica desde Settings → Pages → Deploy from a branch → main → / (root).
