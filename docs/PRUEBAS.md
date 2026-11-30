# Pruebas de Rumbo

Rumbo utiliza Jest como ejecutor, React Testing Library para comprobar componentes e interacciones y MSW para simular las integraciones REST y GraphQL. Playwright recorre la aplicación compilada y el servidor de desarrollo en motores de navegador reales.

## Ejecutar pruebas

Se recomienda Node.js 24.15 o posterior de la rama 24. Las versiones de las dependencias están fijadas en `package-lock.json`.

```bash
npm ci
npm test
npm test -- --coverage
```

`npm run test:coverage` ejecuta Jest con cobertura. `npm run test:watch` vuelve a ejecutar las pruebas al editar archivos. Cada caso tiene un nombre que describe el comportamiento esperado; los resultados JSON conservan ese nombre y su estado.

## Suites y responsabilidades

| Suite                 | Comportamientos comprobados                                                                                                                            |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `app.test.jsx`        | Filtros sin tildes, total del viaje, reinicio al cambiar fecha, respuesta tardía de otro destino, recuperación GraphQL, imágenes y rutas desconocidas. |
| `flows.test.jsx`      | Búsqueda desde inicio, carga y errores REST, reintentos, vacío, país y orden, GraphQL parcial, red, contratos, selección y navegación accesible.       |
| `components.test.jsx` | Tarjetas disponibles y agotadas, selección por teclado, subtotal y total, estados de solicitud e imagen de respaldo.                                   |
| `api.test.js`         | Validador obligatorio, límites de consulta, HTTP 400/404/500, red, JSON y contratos inválidos y cancelación.                                           |
| `graphql.test.js`     | Apollo y MSW, selección de campos, errores de esquema, recurso inexistente, datos parciales y caché por destino.                                       |
| `validators.test.js`  | Fichas incompletas, precios, moneda, disponibilidad, fechas y horas, años bisiestos y pertenencia al destino.                                          |
| `format.test.js`      | Pesos chilenos, búsqueda normalizada, cálculo de noches y fechas de calendario.                                                                        |
| `startup.test.jsx`    | Espera de MSW antes de montar React, alerta si falla el arranque y configuración de servicios externos.                                                |
| `stay.test.jsx`       | Estadías de 1, 7 y 14 noches, límites inválidos, fechas no disponibles, cambios de mes, cachés independientes, totales y limpieza de selección.        |

Las pruebas de tarjetas, estados, validadores y cálculos aíslan responsabilidades concretas. Los casos que montan `App` verifican la integración de componentes, rutas, cachés y servicios simulados. Los recorridos Playwright comprueban el comportamiento en navegador y el registro real del Service Worker.

## Casos y resultados esperados

Cuando REST devuelve HTTP 500, el catálogo muestra una alerta y permite reintentar. El caso de recuperación entrega el error una sola vez y después devuelve un listado válido: al pulsar Reintentar deben aparecer los seis destinos y desaparecer la alerta. Una respuesta vacía, en cambio, presenta el mensaje de catálogo sin resultados. `flows.test.jsx` comprueba estos estados; las capturas de error se encuentran en el [índice de evidencias](../evidencias/README.md).

Si falla únicamente el servicio de hoteles en GraphQL, los vuelos recuperados siguen disponibles, aparece una advertencia y la sección de hoteles informa que no pudo cargar las opciones. Reintentar debe recuperar los hoteles y retirar la advertencia. `graphql.test.js` verifica el contrato de datos parciales y `flows.test.jsx` comprueba el resultado visible de la consulta.

Al elegir el vuelo de Aerolínea Horizonte y Refugio del Fiordo en Puerto Natales, cinco noches deben sumar $373.990. Cambiar a siete noches debe limpiar las selecciones y actualizar el regreso al 19 de enero de 2027; al volver a elegir ambas opciones, el total esperado es $471.990. `stay.test.jsx` verifica el cálculo y los recorridos de navegador lo reproducen en los tres motores.

Las respuestas de otro destino, salida o duración deben rechazarse. Las pruebas de caché comprueban que consultar siete noches conserve intactas las fechas almacenadas para cinco. El caso de concurrencia demora una respuesta de Cusco, navega a San Pedro y verifica que los datos tardíos no reemplacen la pantalla actual.

Los validadores deben rechazar importes negativos, monedas incompatibles, fechas inexistentes y horas fuera de 00:00 a 23:59. Los casos incluyen también una fecha bisiesta válida. Las pruebas de teclado verifican que Escape cierre el menú, actualice `aria-expanded` y devuelva el foco al botón.

## Aislamiento y asincronía

`tests/mocks/server.js` usa los mismos handlers REST y GraphQL que la aplicación. `tests/setup.js` inicia MSW, restaura los handlers después de cada caso y cierra el servidor al terminar. Una solicitud sin handler hace fallar la prueba, incluso si la aplicación captura el error de red.

`server.use(...)` permite definir respuestas temporales para errores, demoras o datos parciales. Las consultas GraphQL atraviesan Apollo y la capa HTTP interceptada por MSW. `tests/helpers/renderApp.jsx` crea rutas en memoria y cachés independientes para cada caso, y las libera al finalizar.

`findByRole`, `findByText` y `waitFor` esperan cambios visibles del DOM. `userEvent` simula escritura, selección y teclado. Los polyfills aportan las APIs web de Node y Undici que MSW necesita en jsdom; se conserva FormData del DOM para los formularios. Babel adapta JSX e `import.meta.env` al entorno de Jest.

## Cobertura

`collectCoverageFrom: ["src/**/*.{js,jsx}"]` incluye componentes, hooks, servicios, mocks, herramientas de desarrollo y arranque, también cuando un archivo no se ejecuta durante las pruebas. CSS, recursos estáticos, dependencias y archivos de prueba quedan fuera de esta medición.

Jest verifica un mínimo global del 60% en sentencias, funciones y líneas, definido en `jest.config.cjs`. Sentencias indica qué instrucciones se ejecutaron; funciones, qué funciones se invocaron; líneas, qué líneas ejecutables se recorrieron. Ramas mide alternativas de condiciones y se informa como una métrica adicional.

`coverage/index.html` muestra el detalle navegable; `coverage/coverage-summary.json` guarda los valores por archivo y `coverage/lcov.info` permite integrarlos con otras herramientas. La cobertura se interpreta junto con las expectativas de cada caso: ejecutar una línea por sí solo no demuestra que su resultado sea correcto.

## Navegadores y evidencias

```bash
npx playwright install chromium firefox webkit
npm run evidencias
```

El comando ejecuta Jest con cobertura, compila, recorre la aplicación con Playwright y genera [el informe de resultados](../evidencias/informe.html), JSON, logs y capturas. Una ejecución con fallos, pruebas omitidas o casos inestables queda registrada como fallida. Para ejecutar solamente los recorridos y la compilación se utiliza `npm run test:e2e`.

Los recorridos verifican búsqueda, filtros e historial, consultas REST y GraphQL, opciones agotadas, selección y cálculo, duración, foco, errores, datos parciales, imágenes, recarga bajo un subdirectorio y ausencia de desbordamiento horizontal a 320, 390, 768 y 1024 px. Los flujos normales se prueban en Chromium, Firefox y WebKit; los controles de simulación utilizan Chromium en desarrollo. La configuración inicia servidores propios en 5176, 4178 y 4179 y los detiene al terminar.

Las capturas de aplicación se guardan en `evidencias/capturas/<proyecto>/`. Cada PNG incluye una franja con motor, versión, tamaño de pantalla, caso y hora de Chile, y tiene un JSON con fecha, URL y metadatos. La franja se inserta al capturar y se retira al continuar las pruebas. Las imágenes se adjuntan al informe Playwright.

Las capturas de resultados en `evidencias/pruebas/chromium/` muestran el resumen por suite, la salida real de Jest, su informe original de cobertura y los resultados de navegador. Jest se ejecuta en jsdom; Chromium se utiliza para capturar sus informes. El resumen por suite y el índice se generan a partir de los JSON de los ejecutores.

`playwright-report/` conserva el informe local y `test-results/` las trazas de fallos. Estas carpetas y `coverage/` se regeneran localmente. GitHub Actions conserva los informes y evidencias como artefactos.

Para actualizar la presentación de informes y capturas a partir de una ejecución ya registrada, se utiliza `npm run evidencias -- --solo-informes`. Esta opción conserva la fecha y los resultados de las pruebas originales.

## Referencias técnicas

- [Configuración de Jest](https://jestjs.io/docs/configuration).
- [Babel con Jest](https://jestjs.io/docs/getting-started#using-babel).
- [React Testing Library](https://testing-library.com/docs/react-testing-library/setup/).
- [MSW en Node](https://mswjs.io/guides/integrations/node).
