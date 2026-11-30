# Evidencias de ejecución de Rumbo

Esta carpeta reúne resultados de pruebas, logs y capturas de la aplicación. El [informe general](informe.html) permite consultar los resultados de Jest y Playwright; los archivos JSON conservan el detalle de los casos ejecutados.

## Última ejecución registrada

Ejecución del 30 de noviembre de 2026 a las 7:41:08 p. m. (America/Santiago). Se aprobaron 97 pruebas de Jest en 9 suites y 29 recorridos de navegador. La compilación de producción terminó correctamente. Las fechas de los ejecutores se conservan al regenerar los informes.

## Consultar resultados

| Evidencia | Qué muestra |
| --- | --- |
| [Resultados de Jest y RTL](pruebas/chromium/01-jest-resultados.png) | Cantidad de casos, estado de cada suite y cobertura global. |
| [Informe original de cobertura](pruebas/chromium/02-cobertura.png) | Métricas de Jest por grupo de archivos. |
| [Resultados Playwright](pruebas/chromium/03-playwright-resultados.png) | Casos ejecutados y resultado por motor de navegador. |
| [Salida real de Jest](pruebas/chromium/04-salida-jest.png) | Transcripción del comando, tabla de cobertura y resumen final. |

El [resumen JSON](resultados.json) concentra los totales. Los resultados originales de [Jest](jest-resultados.json) y [Playwright](playwright-resultados.json) permiten identificar cada caso y su estado. La [cobertura por archivo](cobertura.json) incluye los archivos no ejecutados.

Los logs de [Jest](jest-salida.txt), [compilación](build-salida.txt) y [Playwright](playwright-salida.txt) guardan la salida de los comandos.

## Interpretar la cobertura

| Métrica | Resultado |
| --- | ---: |
| Sentencias | 93.88% |
| Funciones | 93.57% |
| Líneas | 95.6% |
| Ramas | 90.87% |

La medición incluye los 36 archivos JS/JSX de src. Sentencias, funciones y líneas indican qué partes del código se ejecutaron; ramas muestra las alternativas de condiciones recorridas. La [documentación de pruebas](../docs/PRUEBAS.md) explica los escenarios, sus resultados esperados y la configuración de cobertura.

## Capturas por navegador

Las imágenes muestran el catálogo, la planificación, los estados de consulta y las vistas de escritorio, tablet y móvil. Cada PNG tiene un JSON del mismo nombre con motor, versión, tamaño de pantalla, caso, fecha y URL. La franja de identificación se añade al capturar y se retira al continuar el recorrido.

Las capturas de la aplicación corresponden al motor indicado. Las capturas de informes de Jest se realizan con Chromium; Jest ejecuta sus casos en jsdom. El estado de cada prueba se consulta en el JSON de su ejecutor.

| Proyecto y motor | Vista | Tamaño | Captura |
| --- | --- | --- | --- |
| chromium · chromium 159.0.8154.6 | 01-inicio-escritorio | 1440 × 1000 | [Ver](capturas/chromium/01-inicio-escritorio.png) |
| chromium · chromium 159.0.8154.6 | 02-destinos-escritorio | 1440 × 1000 | [Ver](capturas/chromium/02-destinos-escritorio.png) |
| chromium · chromium 159.0.8154.6 | 03-filtro-cultura | 1440 × 1000 | [Ver](capturas/chromium/03-filtro-cultura.png) |
| chromium · chromium 159.0.8154.6 | 04-detalle-y-resumen | 1440 × 1000 | [Ver](capturas/chromium/04-detalle-y-resumen.png) |
| chromium · chromium 159.0.8154.6 | 05-destino-inexistente | 1440 × 1000 | [Ver](capturas/chromium/05-destino-inexistente.png) |
| chromium · chromium 159.0.8154.6 | 06-inicio-movil | 390 × 844 | [Ver](capturas/chromium/06-inicio-movil.png) |
| chromium · chromium 159.0.8154.6 | 07-destinos-movil | 390 × 844 | [Ver](capturas/chromium/07-destinos-movil.png) |
| chromium · chromium 159.0.8154.6 | 08-detalle-movil | 390 × 844 | [Ver](capturas/chromium/08-detalle-movil.png) |
| chromium · chromium 159.0.8154.6 | 13-destinos-tablet | 768 × 950 | [Ver](capturas/chromium/13-destinos-tablet.png) |
| chromium · chromium 159.0.8154.6 | 14-detalle-tablet | 768 × 950 | [Ver](capturas/chromium/14-detalle-tablet.png) |
| chromium · chromium 159.0.8154.6 | 15-estadia-siete-noches | 1440 × 1000 | [Ver](capturas/chromium/15-estadia-siete-noches.png) |
| desarrollo · chromium 159.0.8154.6 | 09-carga-rest | 1440 × 1000 | [Ver](capturas/desarrollo/09-carga-rest.png) |
| desarrollo · chromium 159.0.8154.6 | 10-error-rest-404 | 1440 × 1000 | [Ver](capturas/desarrollo/10-error-rest-404.png) |
| desarrollo · chromium 159.0.8154.6 | 10-error-rest-500 | 1440 × 1000 | [Ver](capturas/desarrollo/10-error-rest-500.png) |
| desarrollo · chromium 159.0.8154.6 | 10-error-rest-network | 1440 × 1000 | [Ver](capturas/desarrollo/10-error-rest-network.png) |
| desarrollo · chromium 159.0.8154.6 | 11-error-graphql | 1440 × 1000 | [Ver](capturas/desarrollo/11-error-graphql.png) |
| desarrollo · chromium 159.0.8154.6 | 12-datos-parciales | 1440 × 1000 | [Ver](capturas/desarrollo/12-datos-parciales.png) |
| firefox · firefox 159.0 | 01-inicio-escritorio | 1440 × 1000 | [Ver](capturas/firefox/01-inicio-escritorio.png) |
| firefox · firefox 159.0 | 02-destinos-escritorio | 1440 × 1000 | [Ver](capturas/firefox/02-destinos-escritorio.png) |
| firefox · firefox 159.0 | 03-filtro-cultura | 1440 × 1000 | [Ver](capturas/firefox/03-filtro-cultura.png) |
| firefox · firefox 159.0 | 04-detalle-y-resumen | 1440 × 1000 | [Ver](capturas/firefox/04-detalle-y-resumen.png) |
| firefox · firefox 159.0 | 05-destino-inexistente | 1440 × 1000 | [Ver](capturas/firefox/05-destino-inexistente.png) |
| firefox · firefox 159.0 | 06-inicio-movil | 390 × 844 | [Ver](capturas/firefox/06-inicio-movil.png) |
| firefox · firefox 159.0 | 07-destinos-movil | 390 × 844 | [Ver](capturas/firefox/07-destinos-movil.png) |
| firefox · firefox 159.0 | 08-detalle-movil | 390 × 844 | [Ver](capturas/firefox/08-detalle-movil.png) |
| firefox · firefox 159.0 | 13-destinos-tablet | 768 × 950 | [Ver](capturas/firefox/13-destinos-tablet.png) |
| firefox · firefox 159.0 | 14-detalle-tablet | 768 × 950 | [Ver](capturas/firefox/14-detalle-tablet.png) |
| firefox · firefox 159.0 | 15-estadia-siete-noches | 1440 × 1000 | [Ver](capturas/firefox/15-estadia-siete-noches.png) |
| webkit · webkit 27.2 | 01-inicio-escritorio | 1440 × 1000 | [Ver](capturas/webkit/01-inicio-escritorio.png) |
| webkit · webkit 27.2 | 02-destinos-escritorio | 1440 × 1000 | [Ver](capturas/webkit/02-destinos-escritorio.png) |
| webkit · webkit 27.2 | 03-filtro-cultura | 1440 × 1000 | [Ver](capturas/webkit/03-filtro-cultura.png) |
| webkit · webkit 27.2 | 04-detalle-y-resumen | 1440 × 1000 | [Ver](capturas/webkit/04-detalle-y-resumen.png) |
| webkit · webkit 27.2 | 05-destino-inexistente | 1440 × 1000 | [Ver](capturas/webkit/05-destino-inexistente.png) |
| webkit · webkit 27.2 | 06-inicio-movil | 390 × 844 | [Ver](capturas/webkit/06-inicio-movil.png) |
| webkit · webkit 27.2 | 07-destinos-movil | 390 × 844 | [Ver](capturas/webkit/07-destinos-movil.png) |
| webkit · webkit 27.2 | 08-detalle-movil | 390 × 844 | [Ver](capturas/webkit/08-detalle-movil.png) |
| webkit · webkit 27.2 | 13-destinos-tablet | 768 × 950 | [Ver](capturas/webkit/13-destinos-tablet.png) |
| webkit · webkit 27.2 | 14-detalle-tablet | 768 × 950 | [Ver](capturas/webkit/14-detalle-tablet.png) |
| webkit · webkit 27.2 | 15-estadia-siete-noches | 1440 × 1000 | [Ver](capturas/webkit/15-estadia-siete-noches.png) |

## Generar evidencias

Instalar dependencias con npm ci y los motores con npx playwright install chromium firefox webkit. Ejecutar npm run evidencias para probar, compilar y actualizar informes, capturas e índice. Los informes locales completos quedan en coverage/index.html y playwright-report/index.html.

npm run evidencias -- --solo-informes actualiza la presentación y las capturas de informes a partir de resultados existentes, conservando las fechas y el resultado de las pruebas originales.
