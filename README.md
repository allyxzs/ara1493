# ARA 1493 · Space Sustainability Planner

[English](README.md) · [Português](README.pt-BR.md) · [Español](README.es.md)

![ARA 1493 demo](assets/demo.gif)

<img src="assets/logo.svg" width="120" alt="ARA 1493 logo">

**A clean-orbit checklist that lives on your machine.** Tick off ten weighted
debris-mitigation practices per mission — deorbit plan, passivation, collision
avoidance, trackability, propellant reserve and friends — and get a 0–100
score, the gaps that cost the most points, concrete next steps and context
flags. Local-first, zero dependencies, trilingual EN/PT/ES.

![ARA 1493 interface](assets/print.png)

## What it does

Each practice is worth fixed points (they sum to 100): deorbit/disposal plan
18, passivation 14, collision-avoidance manoeuvres 14, trackability 12,
propellant reserve 10, conjunction screening 8, design for demise 8, data
sharing 6, breakup prevention 6, end-of-life review 4. Mark each one
`done`, `partial` or `missing` (booleans and 0..1 fractions also work;
absent counts as missing) and the planner returns:

- a **score** (0–100) and **band** — exemplary ≥ 90, strong ≥ 75,
  developing ≥ 55, at-risk ≥ 35, critical below;
- **ranked gaps**: every open practice sorted by points left on the table,
  each with a concrete next step in your language;
- **context flags** from the numbers you supply: stays in orbit > 25 years
  after the mission, congested 700–1000 km band without full collision
  avoidance, heavy spacecraft without full design-for-demise, no disposal
  path, unpassivated breakup risk;
- a **fleet summary**: average score, band counts, best/weakest mission and
  the weakest criterion across all missions.

The web UI is the checklist itself: an orbit ring whose satellite sweeps with
the score, preset missions (exemplary imager, typical CubeSat, legacy relay)
and Done/Partial/Missing pills per practice, updating live. Interface in
English, Portuguese and Spanish with a visible selector; your choice is
saved in `localStorage` and English is the default.

## Demo (real output, fictional missions)

```text
$ ./bin/ara1493 demo
ARA 1493 Space Sustainability Planner — demo (fictional missions) (2026-12-18)
Missions: 6 · Fleet average: 66.3/100
Bands: exemplary 2 · strong 0 · developing 3 · at-risk 0 · critical 1

  AUR-1  Aurora-1 Imaging   SSO 550 km  score    97/100  exemplary   ✓9 ◐1 ✗0
  VRD-2  VerdeSat CubeSat   LEO 510 km  score    61/100  developing  ✓5 ◐3 ✗2
  PLR-3  Polar Watch        SSO 820 km  score    57/100  developing  ✓3 ◐5 ✗2
  LEG-4  Legacy Relay       GEO         score    26/100  critical    ✓1 ◐3 ✗6
  STU-5  Student Cube       LEO 420 km  score    59/100  developing  ✓5 ◐2 ✗3
  TUG-6  Debris Tug Demo    LEO 650 km  score    98/100  exemplary   ✓9 ◐1 ✗0

Weakest criterion across the fleet: collisionAvoidance (42 pts left)
```

![Score per demo mission](assets/grafico.svg)

## Run it

Requires Node.js 22+ (native TypeScript type stripping). No install step,
no dependencies.

```sh
./bin/ara1493 demo                              # offline demo
./bin/ara1493 demo --lang pt                    # demo in Portuguese (--lang en|pt|es)
./bin/ara1493 assess exemplo/missoes.json       # assess your missions
./bin/ara1493 assess file.json --json           # full assessment as JSON
./bin/ara1493 grafico                           # print assets/grafico.svg
./bin/ara1493 serve                             # http://127.0.0.1:14930/
./bin/ara1493 --version
make check                                      # tests + chart diff + demo + example
```

Input JSON: an array of missions, `{"missions":[...]}` or a single mission
object. Each mission: `id`, `name`, optional `orbit`, `altitudeKm`, `massKg`,
`lifetimeYears`, and `items` keyed by criterion id (`deorbitPlan`,
`passivation`, `collisionAvoidance`, `trackability`, `propellantReserve`,
`conjunctionScreening`, `designForDemise`, `dataSharing`,
`breakupPrevention`, `endOfLifeReview`). See `exemplo/missoes.json`.

## API (local only)

The server binds **127.0.0.1:14930** only — nothing leaves your machine.

| Route | Description |
|---|---|
| `GET /` | Trilingual checklist UI (EN/PT/ES) |
| `GET /api/health` | `{"ok":true,"agente":"ara1493","porta":14930}` |
| `GET /api/demo` | Demo assessment as JSON (`?lang=en\|pt\|es`) |
| `POST /api/assess` | Assess missions; body as above, optional `"lang"` |

## Tests

```sh
make test   # node --test tests/*.test.ts
```

Core scoring, bands, flags and validation; HTTP API; and the trilingual
contract — EN/PT/ES dictionaries with identical keys, selector +
`localStorage` persistence, and the three READMEs linked to each other.

## Privacy & honest limits

- **Local-first:** no network calls, no CDN, no telemetry, no accounts.
  Your mission data never leaves `127.0.0.1`.
- **Planning checklist only — not a compliance certification.** It checks
  no regulation (IADC, UN COPUOS, FCC, ESA Zero Debris, national licensing),
  propagates no orbit, runs no conjunction analysis and models no re-entry.
  The weights are a transparent planning heuristic, not an official score.
  Confirm real requirements with your licensing authority and
  mission-assurance team.
- Demo missions are fictional, with a fixed reference date (2026-12-18).

## License

MIT © 2026 allyxzs — see [LICENSE](LICENSE).
