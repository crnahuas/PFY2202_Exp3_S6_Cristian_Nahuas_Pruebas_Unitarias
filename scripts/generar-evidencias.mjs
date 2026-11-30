import { spawn } from "node:child_process";
import { mkdir, readFile, writeFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";
import { capture } from "../tests/e2e/helpers/capture.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
process.chdir(root);
const folder = path.join(root, "evidencias");
const onlyReports = process.argv.includes("--solo-informes");
await mkdir(folder, { recursive: true });
const env = { ...process.env, NO_COLOR: "1" };
delete env.FORCE_COLOR;
const localDate = (value) =>
  new Intl.DateTimeFormat("es-CL", {
    dateStyle: "long",
    timeStyle: "medium",
    timeZone: "America/Santiago",
  }).format(new Date(value));
const escape = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ],
  );
const saveJSON = (name, value) =>
  writeFile(path.join(folder, name), JSON.stringify(value, null, 2) + "\n");
const loadJSON = async (file) => JSON.parse(await readFile(file, "utf8"));

async function run(command, args, log) {
  process.stdout.write(`\nEjecutando ${command} ${args.join(" ")}\n`);
  let output = `$ ${command} ${args.join(" ")}\n`;
  const child = spawn(command, args, {
    cwd: root,
    env,
    stdio: ["ignore", "pipe", "pipe"],
  });
  for (const stream of [child.stdout, child.stderr])
    stream.on("data", (data) => {
      output += data.toString();
      process.stdout.write(data);
    });
  const code = await new Promise((resolve, reject) => {
    child.on("error", reject);
    child.on("close", resolve);
  });
  await writeFile(path.join(folder, log), output);
  if (code !== 0)
    throw new Error(`${command} terminó con código ${code}; revisar ${log}`);
}

function flatten(suites) {
  return suites.flatMap((suite) => [
    ...(suite.specs || []).flatMap((spec) =>
      spec.tests.map((test) => ({
        archivo: spec.file,
        nombre: spec.title,
        proyecto: test.projectName,
        estado: test.status,
        intentos: test.results.map((result) => result.status),
      })),
    ),
    ...flatten(suite.suites || []),
  ]);
}

function html(title, content, date) {
  return `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escape(title)}</title>
  <style>*{box-sizing:border-box}body{margin:0;background:#f2f5f7;color:#152b37;font:16px/1.55 system-ui,sans-serif}main{max-width:1280px;margin:32px auto;padding:32px;background:white}h1{font-size:32px;margin:0 0 8px}h2{font-size:22px;margin-top:30px}.meta{color:#48616e}.ok{color:#145d37;font-weight:700}.metrics{display:flex;flex-wrap:wrap;gap:32px;padding:24px 0;border-block:1px solid #c9d6dd;margin:24px 0}.metrics strong{font-size:30px;display:block}.metrics span{color:#48616e}table{width:100%;border-collapse:collapse;margin:16px 0}th,td{border:1px solid #d1dce2;padding:10px 14px;text-align:left}th{background:#e9eff2}a{color:#236d84}pre{white-space:pre-wrap;overflow-wrap:anywhere;background:#132833;color:#eff8fc;padding:24px;font:13px/1.55 ui-monospace,monospace}@media(max-width:700px){main{padding:18px;margin:12px}.metrics{gap:20px}th,td{padding:8px}}</style>
  <main><p class="meta">Rumbo · Informe de pruebas</p><h1>${escape(title)}</h1><p class="meta">Ejecución: ${escape(localDate(date))} · America/Santiago · Node ${escape(process.version)}</p>${content}</main></html>`;
}

const previousState = onlyReports
  ? await loadJSON(path.join(folder, "estado.json"))
  : null;
if (!onlyReports)
  await saveJSON("estado.json", {
    estado: "en ejecución",
    inicio: new Date().toISOString(),
  });
try {
  if (!onlyReports) {
    await run(
      "npm",
      [
        "run",
        "test:coverage",
        "--",
        "--json",
        "--outputFile=evidencias/jest-resultados.json",
      ],
      "jest-salida.txt",
    );
    await run("npm", ["run", "build"], "build-salida.txt");
    await run(
      process.execPath,
      ["node_modules/@playwright/test/cli.js", "test"],
      "playwright-salida.txt",
    );
  }
  const jest = await loadJSON(path.join(folder, "jest-resultados.json"));
  const playwright = await loadJSON(
    path.join(folder, "playwright-resultados.json"),
  );
  const coverage = await loadJSON(
    path.join(root, "coverage/coverage-summary.json"),
  );
  const browserTests = flatten(playwright.suites);
  if (
    !jest.success ||
    jest.numPendingTests ||
    jest.numTodoTests ||
    playwright.stats.unexpected ||
    playwright.stats.flaky ||
    playwright.stats.skipped ||
    playwright.errors.length ||
    browserTests.some((test) =>
      test.intentos.some((status) => status !== "passed"),
    )
  )
    throw new Error(
      "La evidencia requiere una ejecución completa sin fallos, omisiones ni casos inestables.",
    );

  // Guardar rutas relativas para que las evidencias se puedan compartir.
  for (const name of ["jest-resultados.json", "playwright-resultados.json"])
    await writeFile(
      path.join(folder, name),
      (await readFile(path.join(folder, name), "utf8")).split(root).join("."),
    );
  await saveJSON(
    "cobertura.json",
    Object.fromEntries(
      Object.entries(coverage).map(([key, value]) => [
        key === "total" ? key : path.relative(root, key),
        value,
      ]),
    ),
  );
  const projects = Object.fromEntries(
    [...new Set(browserTests.map((item) => item.proyecto))].map((name) => [
      name,
      browserTests.filter((item) => item.proyecto === name).length,
    ]),
  );
  const summary = {
    sistema: "Rumbo",
    zonaHoraria: "America/Santiago",
    node: process.version,
    jest: {
      exito: jest.success,
      inicio: new Date(jest.startTime).toISOString(),
      suites: jest.numTotalTestSuites,
      pruebas: jest.numTotalTests,
      aprobadas: jest.numPassedTests,
      fallidas: jest.numFailedTests,
      omitidas: jest.numPendingTests,
    },
    cobertura: {
      inclusion: "src/**/*.{js,jsx}",
      archivos: Object.keys(coverage).length - 1,
      total: coverage.total,
      minimosGlobales: { statements: 60, functions: 60, lines: 60 },
    },
    playwright: {
      inicio: playwright.stats.startTime,
      estadisticas: playwright.stats,
      porProyecto: projects,
      casos: browserTests,
    },
    compilacion: { exito: true, salida: "build-salida.txt" },
  };
  await saveJSON("resultados.json", summary);

  const metrics = `<div class="metrics"><div><strong>${jest.numPassedTests}/${jest.numTotalTests}</strong><span>pruebas Jest aprobadas</span></div><div><strong>${jest.numTotalTestSuites}</strong><span>suites aprobadas</span></div><div><strong>${playwright.stats.expected}</strong><span>recorridos de navegador aprobados</span></div></div>`;
  const covRows = [
    ["Sentencias", "statements"],
    ["Funciones", "functions"],
    ["Líneas", "lines"],
    ["Ramas", "branches"],
  ]
    .map(
      ([title, key]) =>
        `<tr><td>${title}</td><td>${coverage.total[key].pct}%</td><td>${coverage.total[key].covered}/${coverage.total[key].total}</td></tr>`,
    )
    .join("");
  const covTable = `<table><thead><tr><th>Métrica global</th><th>Cobertura</th><th>Cubiertas / total</th></tr></thead><tbody>${covRows}</tbody></table>`;
  const jestRows = jest.testResults
    .map(
      (suite) =>
        `<tr><td>${escape(path.relative(root, suite.name))}</td><td>${suite.assertionResults.length}</td><td class="ok">${escape(suite.status)}</td></tr>`,
    )
    .join("");
  await mkdir(path.join(folder, "pruebas"), { recursive: true });
  await writeFile(
    path.join(folder, "pruebas/jest.html"),
    html(
      "Resultados de Jest y React Testing Library",
      `<p>Comando real: <code>npm run test:coverage -- --json --outputFile=evidencias/jest-resultados.json</code></p><p>Entorno de pruebas: jsdom con MSW. La captura del informe se realiza con Chromium.</p>${metrics}<p class="ok">Sin fallos ni pruebas omitidas</p><table><thead><tr><th>Suite</th><th>Casos</th><th>Resultado</th></tr></thead><tbody>${jestRows}</tbody></table><h2>Cobertura de los ${summary.cobertura.archivos} archivos JS y JSX de src</h2>${covTable}<p><a href="../jest-resultados.json">Resultados originales de Jest</a> · <a href="../jest-salida.txt">Salida real de ejecución</a></p>`,
      jest.startTime,
    ),
  );
  const browserRows = browserTests
    .map(
      (test) =>
        `<tr><td>${escape(test.proyecto)}</td><td>${escape(test.nombre)}</td><td class="ok">${escape(test.estado)}</td></tr>`,
    )
    .join("");
  await writeFile(
    path.join(folder, "pruebas/playwright.html"),
    html(
      "Resultados de pruebas en navegador",
      `${metrics}<p class="ok">${playwright.stats.unexpected} fallos · ${playwright.stats.flaky} casos inestables · ${playwright.stats.skipped} omitidos</p><table><thead><tr><th>Proyecto</th><th>Caso ejecutado</th><th>Resultado</th></tr></thead><tbody>${browserRows}</tbody></table><p><a href="../playwright-resultados.json">Resultados originales de Playwright</a></p>`,
      playwright.stats.startTime,
    ),
  );
  const jestLog = await readFile(path.join(folder, "jest-salida.txt"), "utf8");
  await writeFile(
    path.join(folder, "pruebas/salida-jest.html"),
    html(
      "Salida real de ejecución de Jest",
      `<p>Transcripción de <code>evidencias/jest-salida.txt</code>, generada al ejecutar las pruebas de esta ejecución.</p><pre>${escape(jestLog)}</pre>`,
      jest.startTime,
    ),
  );
  await writeFile(
    path.join(folder, "informe.html"),
    html(
      "Evidencias de pruebas de Rumbo",
      `${metrics}${covTable}<p class="ok">Compilación de producción aprobada</p><ul><li><a href="pruebas/jest.html">Detalle por suite Jest</a></li><li><a href="pruebas/playwright.html">Detalle por caso de navegador</a></li><li><a href="../coverage/index.html">Cobertura original de Jest (informe local regenerable)</a></li><li><a href="../playwright-report/index.html">Informe original de Playwright (local regenerable)</a></li></ul>`,
      jest.startTime,
    ),
  );

  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 1000 },
    });
    for (const [name, file, title] of [
      [
        "01-jest-resultados",
        path.join(folder, "pruebas/jest.html"),
        "Resultados reales de Jest y RTL con MSW",
      ],
      [
        "02-cobertura",
        path.join(root, "coverage/index.html"),
        "Informe original de cobertura de Jest",
      ],
      [
        "03-playwright-resultados",
        path.join(folder, "pruebas/playwright.html"),
        "Resultados reales de Chromium, Firefox y WebKit",
      ],
      [
        "04-salida-jest",
        path.join(folder, "pruebas/salida-jest.html"),
        "Salida real del comando de pruebas Jest",
      ],
    ]) {
      await page.goto(pathToFileURL(file).href);
      await capture(page, { project: { name: "chromium" }, title }, name, {
        directory: "evidencias/pruebas",
      });
    }
  } finally {
    await browser.close();
  }

  const captures = [];
  for (const project of await readdir(path.join(folder, "capturas"))) {
    if (!Object.hasOwn(projects, project)) continue;
    for (const name of await readdir(path.join(folder, "capturas", project))) {
      if (!name.endsWith(".png")) continue;
      const metadata = await loadJSON(
        path.join(folder, "capturas", project, name.replace(/\.png$/, ".json")),
      );
      captures.push({ project, name, metadata });
    }
  }
  const index = `# Evidencias de ejecución de Rumbo

Esta carpeta reúne resultados de pruebas, logs y capturas de la aplicación. El [informe general](informe.html) permite consultar los resultados de Jest y Playwright; los archivos JSON conservan el detalle de los casos ejecutados.

## Última ejecución registrada

Ejecución del ${localDate(jest.startTime)} (America/Santiago). Se aprobaron ${jest.numPassedTests} pruebas de Jest en ${jest.numTotalTestSuites} suites y ${playwright.stats.expected} recorridos de navegador. La compilación de producción terminó correctamente. Las fechas de los ejecutores se conservan al regenerar los informes.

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
${[
  ["Sentencias", "statements"],
  ["Funciones", "functions"],
  ["Líneas", "lines"],
  ["Ramas", "branches"],
]
  .map(([title, key]) => `| ${title} | ${coverage.total[key].pct}% |`)
  .join("\n")}

La medición incluye los ${summary.cobertura.archivos} archivos JS/JSX de src. Sentencias, funciones y líneas indican qué partes del código se ejecutaron; ramas muestra las alternativas de condiciones recorridas. La [documentación de pruebas](../docs/PRUEBAS.md) explica los escenarios, sus resultados esperados y la configuración de cobertura.

## Capturas por navegador

Las imágenes muestran el catálogo, la planificación, los estados de consulta y las vistas de escritorio, tablet y móvil. Cada PNG tiene un JSON del mismo nombre con motor, versión, tamaño de pantalla, caso, fecha y URL. La franja de identificación se añade al capturar y se retira al continuar el recorrido.

Las capturas de la aplicación corresponden al motor indicado. Las capturas de informes de Jest se realizan con Chromium; Jest ejecuta sus casos en jsdom. El estado de cada prueba se consulta en el JSON de su ejecutor.

| Proyecto y motor | Vista | Tamaño | Captura |
| --- | --- | --- | --- |
${captures.map(({ project, name, metadata: m }) => `| ${project} · ${m.motor} ${m.version} | ${name.replace(/\.png$/, "")} | ${m.viewport.width} × ${m.viewport.height} | [Ver](capturas/${project}/${name}) |`).join("\n")}

## Generar evidencias

Instalar dependencias con npm ci y los motores con npx playwright install chromium firefox webkit. Ejecutar npm run evidencias para probar, compilar y actualizar informes, capturas e índice. Los informes locales completos quedan en coverage/index.html y playwright-report/index.html.

npm run evidencias -- --solo-informes actualiza la presentación y las capturas de informes a partir de resultados existentes, conservando las fechas y el resultado de las pruebas originales.
`;
  await writeFile(path.join(folder, "README.md"), index);
  await saveJSON("estado.json", {
    estado: "aprobado",
    fin: previousState?.fin || new Date().toISOString(),
    informesActualizados: new Date().toISOString(),
    pruebasJest: jest.numPassedTests,
    pruebasNavegador: playwright.stats.expected,
    capturasAplicacion: captures.length,
    capturasPruebas: 4,
  });
  process.stdout.write(
    `\n${onlyReports ? "Informes actualizados" : "Evidencias listas"}: ${jest.numPassedTests} pruebas Jest, ${playwright.stats.expected} recorridos y ${captures.length + 4} capturas.\n`,
  );
} catch (error) {
  await saveJSON("estado.json", {
    estado: "fallido",
    fin: new Date().toISOString(),
    error: error.message,
  });
  process.stderr.write(`${error.stack}\n`);
  process.exitCode = 1;
}
