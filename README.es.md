# ARA 1493 · Planificador de Sostenibilidad Espacial

[English](README.md) · [Português](README.pt-BR.md) · [Español](README.es.md)

![Demo de ARA 1493](assets/demo.gif)

<img src="assets/logo.svg" width="120" alt="Logo de ARA 1493">

**Una lista de órbita limpia que vive en tu máquina.** Marca diez prácticas
ponderadas de mitigación de desechos por misión —plan de desorbitación,
pasivación, evasión de colisiones, rastreabilidad, reserva de propelente y
compañía— y obtén una nota de 0 a 100, las brechas que más puntos cuestan,
próximos pasos concretos y alertas de contexto. Local-first, cero
dependencias, trilingüe EN/PT/ES.

![Interfaz de ARA 1493](assets/print.png)

## Qué hace

Cada práctica vale puntos fijos (suman 100): plan de
desorbitación/eliminación 18, pasivación 14, maniobras de evasión de
colisiones 14, rastreabilidad 12, reserva de propelente 10, cribado de
conjunciones 8, diseño para desintegración 8, intercambio de datos 6,
prevención de fragmentación 6, revisión de fin de vida útil 4. Marca cada
una como `done`, `partial` o `missing` (también funcionan booleanos y
fracciones 0..1; lo ausente cuenta como faltante) y el planificador devuelve:

- una **nota** (0–100) y una **banda**: ejemplar ≥ 90, fuerte ≥ 75, en
  evolución ≥ 55, en riesgo ≥ 35, crítica por debajo;
- **brechas ordenadas**: cada práctica pendiente ordenada por los puntos
  pendientes, cada una con un próximo paso concreto en tu idioma;
- **alertas de contexto** a partir de los números que aportas: permanece en
  órbita > 25 años tras la misión, banda congestionada de 700–1000 km sin
  evasión completa, nave pesada sin diseño completo de desintegración, sin
  vía de eliminación, riesgo de fragmentación sin pasivación;
- un **resumen de la flota**: nota media, conteo por banda, mejor/peor
  misión y el criterio más débil de todas.

La interfaz web es la propia lista: un anillo orbital cuyo satélite se mueve
con la nota, misiones predefinidas (imager ejemplar, CubeSat típico,
repetidor legado) y píldoras Hecho/Parcial/Ausente por práctica,
actualizándose en vivo. Interfaz en inglés, portugués y español con selector
visible; tu elección se guarda en `localStorage` y el inglés es el
predeterminado.

## Demo (salida real, misiones ficticias)

```text
$ ./bin/ara1493 demo --lang es
ARA 1493 Planificador de Sostenibilidad Espacial — demo (misiones ficticias) (2026-12-18)
Misiones: 6 · Promedio de la flota: 66.3/100
Bandas: exemplary 2 · strong 0 · developing 3 · at-risk 0 · critical 1

  AUR-1  Aurora-1 Imaging   SSO 550 km  nota    97/100  exemplary   ✓9 ◐1 ✗0
  VRD-2  VerdeSat CubeSat   LEO 510 km  nota    61/100  developing  ✓5 ◐3 ✗2
  PLR-3  Polar Watch        SSO 820 km  nota    57/100  developing  ✓3 ◐5 ✗2
  LEG-4  Legacy Relay       GEO         nota    26/100  critical    ✓1 ◐3 ✗6
  STU-5  Student Cube       LEO 420 km  nota    59/100  developing  ✓5 ◐2 ✗3
  TUG-6  Debris Tug Demo    LEO 650 km  nota    98/100  exemplary   ✓9 ◐1 ✗0
```

![Nota por misión de la demo](assets/grafico.svg)

## Cómo ejecutarlo

Requiere Node.js 22+ (type stripping nativo de TypeScript). Sin instalación,
sin dependencias.

```sh
./bin/ara1493 demo                              # demo sin conexión
./bin/ara1493 demo --lang es                    # demo en español (--lang en|pt|es)
./bin/ara1493 assess exemplo/missoes.json       # evalúa tus misiones
./bin/ara1493 assess archivo.json --json        # evaluación completa en JSON
./bin/ara1493 grafico                           # imprime assets/grafico.svg
./bin/ara1493 serve                             # http://127.0.0.1:14930/
./bin/ara1493 --version
make check                                      # pruebas + diff del gráfico + demo + ejemplo
```

JSON de entrada: un arreglo de misiones, `{"missions":[...]}` o un único
objeto de misión. Cada misión: `id`, `name`, opcionales `orbit`,
`altitudeKm`, `massKg`, `lifetimeYears`, e `items` por id de criterio
(`deorbitPlan`, `passivation`, `collisionAvoidance`, `trackability`,
`propellantReserve`, `conjunctionScreening`, `designForDemise`,
`dataSharing`, `breakupPrevention`, `endOfLifeReview`). Mira
`exemplo/missoes.json`.

## API (solo local)

El servidor escucha solo en **127.0.0.1:14930**: nada sale de tu máquina.

| Ruta | Descripción |
|---|---|
| `GET /` | Interfaz trilingüe de la lista (EN/PT/ES) |
| `GET /api/health` | `{"ok":true,"agente":"ara1493","porta":14930}` |
| `GET /api/demo` | Evaluación de la demo en JSON (`?lang=en\|pt\|es`) |
| `POST /api/assess` | Evalúa misiones; cuerpo como arriba, `"lang"` opcional |

## Pruebas

```sh
make test   # node --test tests/*.test.ts
```

Núcleo de puntuación, bandas, alertas y validación; API HTTP; y el contrato
trilingüe: diccionarios EN/PT/ES con claves idénticas, selector +
persistencia en `localStorage`, y los tres README enlazados entre sí.

## Privacidad y límites honestos

- **Local-first:** sin llamadas de red, sin CDN, sin telemetría, sin cuentas.
  Los datos de tus misiones nunca salen de `127.0.0.1`.
- **Solo lista de planificación — no es una certificación de conformidad.**
  No verifica ninguna norma (IADC, COPUOS/ONU, FCC, ESA Zero Debris,
  licencias nacionales), no propaga órbitas, no hace análisis de conjunciones
  ni modela la reentrada. Los pesos son una heurística transparente de
  planificación, no una nota oficial. Confirma los requisitos reales con la
  autoridad de licencias y el equipo de aseguramiento de la misión.
- Las misiones de la demo son ficticias, con fecha de referencia fija
  (2026-12-18).

## Licencia

MIT © 2026 allyxzs — mira [LICENSE](LICENSE).
