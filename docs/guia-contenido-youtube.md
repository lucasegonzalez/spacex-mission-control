# Control de Misión — Guía para tu canal de YouTube

## Qué es esto

`mission-control.html` es una sala de control de misión completa en un solo archivo: lo abrís con doble clic en cualquier navegador y funciona sin instalar nada ni levantar un servidor (las tipografías y las fotos se cargan de internet; si no hay conexión, todo lo demás funciona igual). Simula el ascenso completo con un modelo físico que usa los parámetros públicos reales de **tres vehículos distintos**: el Falcon 9 (549 t, 7.607 kN), el Falcon Heavy (1.421 t, 27 motores, tres núcleos) y el Electron de Rocket Lab (13 t, fibra de carbono, turbobombas eléctricas). Los números coinciden con los órdenes de magnitud reales: Max-Q de ~30 kPa, MECO a 2,3 km/s, inserción orbital a 7,8 km/s, límites estructurales de 3,6 a 6,5 g según el vehículo.

Incluye seis misiones reales: SAOCOM 1B (el satélite radar argentino de CONAE, que inauguró el corredor polar sur desde Cabo Cañaveral), un lote Starlink desde Vandenberg, un Dragon de carga a la ISS, el Türksat 5B a órbita geoestacionaria, el **Europa Clipper en Falcon Heavy** rumbo a Júpiter, y **CAPSTONE en Electron** desde una península de Nueva Zelanda rumbo a la Luna. Tres cohetes, cuatro plataformas de lanzamiento en dos hemisferios, y la misma física contada a escalas separadas por un factor de 100.

## Qué tiene para el storytelling

El **modo historia** (la barra violeta de abajo) narra el vuelo en tiempo real: en cada momento clave aparece un texto que explica qué está pasando y, más importante, qué te está diciendo el dato. Está escrito con estructura narrativa: presenta un conflicto (dos variables compitiendo en Max-Q), lo resuelve, y cierra con la ecuación de Tsiolkovsky como moraleja. Podés leerlo tal cual como guion o usarlo de esqueleto.

La **voz de control de misión** anuncia los eventos en español con síntesis de voz del navegador ("Máxima presión dinámica", "Separación de etapas confirmada"), hay cuenta regresiva con beeps, rumble de motores generado por síntesis (sin material con derechos de autor: todo el audio se genera en vivo) y una cámara cinematográfica que sigue al cohete desde la plataforma hasta que aparece la curvatura de la Tierra con su halo atmosférico.

Cada misión arranca ahora con un **briefing animado**: un mapa mundial estilo sala de operaciones que hace zoom desde el planeta entero hasta la plataforma exacta (Cabo Cañaveral, Kennedy, Vandenberg o Māhia en Nueva Zelanda), dibuja el azimut real de lanzamiento como arco sobre el mapa — el de SAOCOM apunta al sur bordeando Florida, el de la ISS al noreste a 51,6° — y muestra la **foto real del lanzamiento** con su crédito y licencia. Las fotos salen de Wikimedia Commons: obras de NASA y la Fuerza Espacial de EE.UU. en dominio público, con el crédito visible en pantalla (y cuando la foto es de otra misión del mismo cohete, el pie lo aclara — esa honestidad también es contenido). Importante: las fotos se descargan de internet al abrir el archivo, y algunos visores integrados de HTML bloquean imágenes externas; abrí el archivo directamente en Chrome, Edge o Firefox y se van a ver. Ese briefing es tu cold-open: 20 segundos de mapa + foto + datos antes de la cuenta regresiva.

El detalle que más rinde en cámara: los gráficos muestran el **pasado en brillante y el futuro en punteado tenue**. Podés decir "esto es lo que el modelo predice que va a pasar… veamos si pasa" y dejar que la curva se pinte sola. Es tensión narrativa gratis.

## Cómo grabarlo

Abrí el archivo en Chrome o Edge a pantalla completa (F11) y capturá con OBS. Al abrir aparece el briefing con el mapa; Enter o el botón "Ir a la plataforma" te llevan a la sala de control, y el botón 🗺 Briefing lo reabre cuando quieras (útil para regrabar el cold-open). Durante el vuelo, un minimapa en la esquina inferior derecha dibuja la traza en tierra en vivo — el recorrido real del cohete sobre el planeta, con la ruta prevista punteada y el avance en ámbar — perfecto para cortes de cámara. La barra espaciadora pausa y reanuda, la R reinicia, el botón ⏩ acelera a 2×, 4× u 8× (útil para la fase larga de la segunda etapa), y podés hacer clic en cualquier evento de la línea de tiempo para saltar directo cuatro segundos antes de que ocurra — ideal para regrabar solo el momento de Max-Q o la separación. El scrubber te deja ir a cualquier instante. Si vas a poner tu propia voz encima, apagá la voz sintética con el botón 🔊.

Un plan de rodaje que funciona: grabá una pasada completa a 1× hasta Max-Q, saltá a MECO y grabá hasta SES-1, acelerá a 4× durante el quemado largo, y volvé a 1× para el SECO. Después grabá por separado el panel de Análisis 📊 y el de Fuentes 🔭 para los segmentos explicativos.

## Estructura de guion sugerida (8–12 minutos)

**Apertura (0:00).** "549 toneladas están por dejar el planeta. El 90% es combustible. Y cada segundo de este vuelo deja un rastro de datos que cuenta una historia mejor que cualquier cámara." Arrancás la cuenta regresiva.

**Acto 1 — El despegue engañoso (T+0 a T+40).** El mito: los cohetes salen disparados. El dato: la aceleración inicial apenas supera 1g. Mostrás la curva de velocidad que no es recta y explicás por qué: el cohete quema 2,5 toneladas por segundo, y F = m·a con m cayendo es aceleración creciente.

**Acto 2 — El clímax medible (T+40 a T+90).** Max-Q. Acá está tu conflicto narrativo: en q = ½·ρ·v², la velocidad empuja el estrés hacia arriba y el aire cada vez más fino lo empuja hacia abajo. El cohete baja la potencia al 70% para sobrevivir el cruce — y eso se ve como un valle en la curva de aceleración. "El momento más peligroso del vuelo no se ve: se mide."

**Acto 3 — La transformación (MECO a SECO).** La separación, el motor de vacío, la cofia que se descarta porque cada kilo cuesta miles de dólares. Y el giro conceptual que más engancha: a 200 km de altura la gravedad sigue siendo el 90% de la superficial. Estar en órbita no es escapar de la gravedad, es caer eternamente de costado. El gráfico lo demuestra solo: la altitud se aplana mientras la velocidad no para de subir.

**Cierre — La moraleja matemática.** Abrís el panel de Análisis: de 549 toneladas, llegaron a órbita unas 25. Ese cociente es la ecuación del cohete, y explica por qué reutilizar el booster cambió la economía espacial entera.

## Los cinco conceptos de análisis de datos que enseña

Primero, que **una curva tiene forma por una razón física**: la velocidad no es recta porque la masa cae. Segundo, que **los extremos son eventos**: el pico de q no es un número, es Max-Q, un momento con nombre y consecuencias de diseño. Tercero, que **las anomalías delatan decisiones**: el valle en la aceleración no es ruido, es un throttle-down deliberado — enseñar a leer quiebres en series temporales es enseñar análisis exploratorio. Cuarto, que **correlacionar dos series cuenta más que una**: altitud plana + velocidad creciente = la definición operativa de "órbita". Quinto, que **todo modelo se valida contra la realidad**: el panel de Análisis compara los valores simulados con los reales publicados, y admitir el margen de error suma credibilidad.

## Dónde buscar datos reales (para los próximos videos)

La **API pública de SpaceX** (`api.spacexdata.com/v4`, proyecto comunitario r/spacex-api) devuelve en JSON todos los lanzamientos históricos: fechas, cargas, boosters, aterrizajes. Sin registro. Con pandas y 30 líneas de Python sale un video de "analicé 300 lanzamientos y esto encontré". **Launch Library 2** (`ll.thespacedevs.com`) cubre todas las agencias del mundo, pasadas y futuras. Para telemetría de vuelos reales, la comunidad extrae los números de los webcasts oficiales con OCR — buscá "spacex telemetry extraction" en GitHub; el proceso mismo (visión por computadora robándole datos a un video) es un episodio entero. **Flight Club** (`flightclub.io`) publica simulaciones de alta fidelidad para comparar contra tu modelo. **CelesTrak** (`celestrak.org`) da los elementos orbitales de todos los satélites activos: graficar la constelación Starlink completa lleva 20 líneas de Python. **Space-Track** (registro gratuito) tiene el catálogo oficial de objetos y reentradas. **NASA Open Data** (`api.nasa.gov`) ofrece cientos de APIs con clave gratuita. Y **CONAE** publica el catálogo de imágenes SAOCOM: el puente directo con la audiencia argentina.

## Ideas de serie

Este archivo es el episodio piloto: "anatomía de un lanzamiento contada por sus datos". El comparador de vehículos ya te da el episodio 2 gratis: correr la misma misión mental en el Electron de 13 toneladas y en el Falcon Heavy de 1.421 y superponer las curvas — mismo Max-Q en kPa, tiempos totalmente distintos, misma ecuación de Tsiolkovsky. Episodios naturales que salen de las fuentes de arriba: analizar el historial completo de aterrizajes de boosters con la API de SpaceX (¿mejoró la tasa de éxito con los años?); extraer telemetría real de un webcast con OCR y superponerla sobre este simulador para ver dónde acierta y dónde falla el modelo; mapear Starlink en 3D con los TLE de CelesTrak; y la historia de SAOCOM contada con imágenes radar reales del catálogo de CONAE. Cada episodio usa una fuente distinta y una técnica distinta — eso es un curso de ciencia de datos disfrazado de canal espacial.

## Qué necesitás para ir más allá

Para los videos de análisis: Python con pandas, matplotlib o plotly, y requests para las APIs — todo gratis. Para modificar este simulador: es HTML, CSS y JavaScript puro sin dependencias, así que cualquier editor sirve. La física está en `simulate()`, los cohetes en el objeto `VEHICLES` (agregar un vehículo nuevo es llenar una ficha técnica: masas, empujes, Isp) y las misiones en el arreglo `MISSIONS` (nombre, vehículo, carga, plataforma con coordenadas, azimut, foto de Commons con su crédito). El mapa mundial está embebido como costas simplificadas de Natural Earth, así que funciona sin conexión. Si querés subirlo online para que tu audiencia juegue, GitHub Pages lo sirve gratis tal cual está.

## Nota de honestidad intelectual (usala en cámara)

El modelo es 2D y educativo: reproduce los órdenes de magnitud correctos pero no es un simulador de precisión orbital. Decirlo explícitamente en el video no debilita el contenido — lo vuelve ciencia de verdad, porque enseña que todo modelo tiene supuestos y límites, y que la primera pregunta del análisis de datos siempre es "¿de dónde salió este número y cuánto le creo?".
