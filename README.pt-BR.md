# ARA 1493 · Planejador de Sustentabilidade Espacial

[English](README.md) · [Português](README.pt-BR.md) · [Español](README.es.md)

![Demo do ARA 1493](assets/demo.gif)

<img src="assets/logo.svg" width="120" alt="Logo do ARA 1493">

**Um checklist de órbita limpa que mora na sua máquina.** Marque dez práticas
ponderadas de mitigação de detritos por missão — plano de deorbit, passivação,
evasão de colisão, rastreabilidade, reserva de propelente e companhia — e
receba uma nota de 0 a 100, as lacunas que mais custam pontos, próximos
passos concretos e alertas de contexto. Local-first, zero dependências,
trilíngue EN/PT/ES.

![Interface do ARA 1493](assets/print.png)

## O que faz

Cada prática vale pontos fixos (somam 100): plano de deorbit/descarte 18,
passivação 14, manobras de evasão de colisão 14, rastreabilidade 12, reserva
de propelente 10, triagem de conjunções 8, projeto para desintegração 8,
compartilhamento de dados 6, prevenção de fragmentação 6, revisão de fim de
vida 4. Marque cada uma como `done`, `partial` ou `missing` (booleanos e
frações 0..1 também funcionam; ausente conta como faltando) e o planejador
devolve:

- uma **nota** (0–100) e uma **faixa** — exemplar ≥ 90, forte ≥ 75, em
  evolução ≥ 55, em risco ≥ 35, crítica abaixo;
- **lacunas ranqueadas**: toda prática em aberto ordenada pelos pontos em
  aberto, cada uma com um próximo passo concreto no seu idioma;
- **alertas de contexto** a partir dos números que você fornece: fica em
  órbita > 25 anos após a missão, faixa congestionada de 700–1000 km sem
  evasão completa, espaçonave pesada sem projeto completo de desintegração,
  sem caminho de descarte, risco de fragmentação sem passivação;
- um **resumo da frota**: nota média, contagem por faixa, melhor/pior missão
  e o critério mais fraco entre todas.

A interface web é o próprio checklist: um anel orbital cujo satélite varre
conforme a nota, missões predefinidas (imageador exemplar, CubeSat típico,
repetidor legado) e pílulas Pronto/Parcial/Ausente por prática, atualizando
ao vivo. Interface em inglês, português e espanhol com seletor visível; sua
escolha fica salva no `localStorage` e o inglês é o padrão.

## Demo (saída real, missões fictícias)

```text
$ ./bin/ara1493 demo --lang pt
ARA 1493 Planejador de Sustentabilidade Espacial — demo (missões fictícias) (2026-12-18)
Missões: 6 · Média da frota: 66.3/100
Faixas: exemplary 2 · strong 0 · developing 3 · at-risk 0 · critical 1

  AUR-1  Aurora-1 Imaging   SSO 550 km  nota    97/100  exemplary   ✓9 ◐1 ✗0
  VRD-2  VerdeSat CubeSat   LEO 510 km  nota    61/100  developing  ✓5 ◐3 ✗2
  PLR-3  Polar Watch        SSO 820 km  nota    57/100  developing  ✓3 ◐5 ✗2
  LEG-4  Legacy Relay       GEO         nota    26/100  critical    ✓1 ◐3 ✗6
  STU-5  Student Cube       LEO 420 km  nota    59/100  developing  ✓5 ◐2 ✗3
  TUG-6  Debris Tug Demo    LEO 650 km  nota    98/100  exemplary   ✓9 ◐1 ✗0
```

![Nota por missão da demo](assets/grafico.svg)

## Como rodar

Requer Node.js 22+ (type stripping nativo de TypeScript). Sem instalação,
sem dependências.

```sh
./bin/ara1493 demo                              # demo offline
./bin/ara1493 demo --lang pt                    # demo em português (--lang en|pt|es)
./bin/ara1493 assess exemplo/missoes.json       # avalia suas missões
./bin/ara1493 assess arquivo.json --json        # avaliação completa em JSON
./bin/ara1493 grafico                           # imprime assets/grafico.svg
./bin/ara1493 serve                             # http://127.0.0.1:14930/
./bin/ara1493 --version
make check                                      # testes + diff do gráfico + demo + exemplo
```

JSON de entrada: um array de missões, `{"missions":[...]}` ou um único objeto
de missão. Cada missão: `id`, `name`, opcionais `orbit`, `altitudeKm`,
`massKg`, `lifetimeYears`, e `items` por id de critério (`deorbitPlan`,
`passivation`, `collisionAvoidance`, `trackability`, `propellantReserve`,
`conjunctionScreening`, `designForDemise`, `dataSharing`,
`breakupPrevention`, `endOfLifeReview`). Veja `exemplo/missoes.json`.

## API (só local)

O servidor escuta apenas em **127.0.0.1:14930** — nada sai da sua máquina.

| Rota | Descrição |
|---|---|
| `GET /` | Interface trilíngue do checklist (EN/PT/ES) |
| `GET /api/health` | `{"ok":true,"agente":"ara1493","porta":14930}` |
| `GET /api/demo` | Avaliação da demo em JSON (`?lang=en\|pt\|es`) |
| `POST /api/assess` | Avalia missões; corpo como acima, `"lang"` opcional |

## Testes

```sh
make test   # node --test tests/*.test.ts
```

Núcleo de pontuação, faixas, alertas e validação; API HTTP; e o contrato
trilíngue — dicionários EN/PT/ES com chaves idênticas, seletor + persistência
no `localStorage`, e os três READMEs linkados entre si.

## Privacidade e limites honestos

- **Local-first:** sem chamadas de rede, sem CDN, sem telemetria, sem contas.
  Os dados das suas missões nunca saem de `127.0.0.1`.
- **Apenas checklist de planejamento — não é certificação de conformidade.**
  Não verifica nenhuma norma (IADC, COPUOS/ONU, FCC, ESA Zero Debris,
  licenciamento nacional), não propaga órbita, não faz análise de conjunção
  nem modela reentrada. Os pesos são uma heurística transparente de
  planejamento, não uma nota oficial. Confirme os requisitos reais com o
  órgão licenciador e a equipe de garantia da missão.
- As missões da demo são fictícias, com data de referência fixa (2026-12-18).

## Licença

MIT © 2026 allyxzs — veja [LICENSE](LICENSE).
