Descubrí MVD

Una web para encontrar qué hacer en Montevideo según el tiempo, el presupuesto y los gustos de cada persona, y para armar una salida completa en un par de clics.

¿Qué es?

Descubrí MVD es una aplicación web que resuelve un problema cotidiano: tener un rato libre en Montevideo y no saber qué hacer. Reúne un catálogo de 111 actividades (paseos, museos, ferias, música, gastronomía, deporte, vida nocturna) y permite filtrarlas o dejar que la app proponga un plan armado.

Es un proyecto académico grupal: partió de entrevistas, requerimientos y bocetos, y se construyó en TypeScript puro, sin frameworks de interfaz, con el dominio separado de la UI y cubierto por tests.

Qué se puede hacer Filtrar el catálogo por tiempo disponible (60, 120 o 240 minutos), presupuesto (gratis, hasta $500, $1.000 o $2.000), zona de la ciudad (7 zonas), intereses (7 categorías) y con quién se sale (solo, en pareja o en grupo). Armar una salida automáticamente. Se elige con quién, presupuesto, tiempo y cantidad máxima de paradas (hasta 5), y la app propone secuencias de actividades. Cada propuesta se puede reordenar, se le pueden quitar paradas y se pueden ver más propuestas. Ver el recorrido en Google Maps caminando, en transporte público o en auto, con las paradas del plan ya cargadas (Google Maps puede limitar los puntos intermedios según el dispositivo). Consultar la ficha de cada actividad: zona, dirección, días y horarios, precio, duración estimada y un botón "Cómo llegar". Usarla desde el celular: el diseño es responsive, con el panel de filtros adaptado a pantallas chicas.

Cómo arma los planes

El armador está en src/domain/armarPlanes.ts y es lógica pura, sin dependencia de la interfaz:

Filtra las actividades compatibles con el contexto, el presupuesto y el tiempo elegidos. A partir de cada candidata construye un plan de forma voraz (greedy): en cada paso suma la actividad con mejor puntaje que todavía entre en el presupuesto y el tiempo restantes. El puntaje premia que coincida con los intereses, que esté en la misma zona que la parada anterior (para evitar traslados largos), que aporte una categoría nueva y que no sea una actividad "cotidiana", priorizando salidas más organizadas. Elimina planes repetidos, los ordena (más paradas, más intereses cubiertos, una sola zona, menor precio) y devuelve hasta 24 propuestas.

El código está dividido en tres capas, para que la lógica de negocio no dependa de la interfaz:

src/ ├── domain/ Modelo y lógica de negocio (Actividad, Zona, Horario, Categoria, │ filtrarActividades, armarPlanes). TypeScript puro, sin DOM. ├── data/ Catálogo de actividades de ejemplo (111 actividades). └── interface/ Interfaz: componentes (filtros, tarjetas, ficha, armador de planes), adaptadores del dominio a la vista y estilos. test/ Tests unitarios del dominio.

Las clases del dominio validan sus datos (por ejemplo, el precio no puede ser negativo y la duración debe ser mayor a cero), y un adaptador convierte esos objetos en el formato que consume la interfaz.

Calidad 334 tests con Vitest sobre el dominio y los datos, con 100 % de cobertura de sentencias, ramas, funciones y líneas. ESLint y Prettier configurados para todo src/. Interfaz pensada para accesibilidad: enlace para saltar al contenido, etiquetas ARIA y controles operables con teclado.

Cómo correrlo

Requiere Node.js instalado. git clone cd npm install npm run dev

npm run test # tests con reporte de cobertura npm run lint # ESLint npm run format # Prettier npm run build # compilación de producción (tsc + vite build) npm run preview # sirve el build generado

Datos y créditos Las actividades, precios y horarios son datos de ejemplo armados para el proyecto y no representan información oficial. Antes de salir, conviene verificar apertura y precios reales. La aplicación no usa backend ni base de datos: el catálogo está en src/data/actividades.ts.