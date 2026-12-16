# Documentação — PassHub Radar de Preços

Esta pasta separa o que é **contexto institucional** (por que o projeto existe, para quem e o que conta como resposta certa) do que é **documentação de protótipo** (como o mini sistema foi desenhado, construído e testado).

## Institucional

- [`institucional/01-contexto-e-problema.md`](institucional/01-contexto-e-problema.md) — a PassHub, o desafio, o usuário, a definição de "bom preço" e o impacto de errar.
- [`institucional/02-pesquisa-e-referencias.md`](institucional/02-pesquisa-e-referencias.md) — o que aprendemos pesquisando Google Flights, Skyscanner e artigos sobre preço de passagens.
- [`institucional/03-planilha-do-piloto.md`](institucional/03-planilha-do-piloto.md) — leitura da planilha real, hipóteses por coluna, decisão de modelagem e pergunta para o Tutor de IA.

## Protótipo

- [`prototipo/01-arquitetura.md`](prototipo/01-arquitetura.md) — monolito modular, DDD no contexto `radar`, FSD no front, stack e topologia local.
- [`prototipo/02-modelo-de-dados.md`](prototipo/02-modelo-de-dados.md) — tabelas, relações, índices e dados sintéticos do piloto.
- [`prototipo/03-regra-do-radar.md`](prototipo/03-regra-do-radar.md) — regra exata de classificação, janela, percentis, tendência e casos de borda.
- [`prototipo/04-api.md`](prototipo/04-api.md) — contrato REST, exemplos de resposta e erros.
- [`prototipo/05-testes.md`](prototipo/05-testes.md) — estratégia de TDD e testes E2E por camada.
- [`prototipo/06-plano-de-implementacao.md`](prototipo/06-plano-de-implementacao.md) — ordem de execução e rastreabilidade das tarefas.
- [`prototipo/07-alerta-simulado.md`](prototipo/07-alerta-simulado.md) — regra e persistência local do alerta simulado de preço.

## Decisões e aprendizados

- [`../DECISOES.md`](../DECISOES.md) — prioridades, o que ficou de fora, onde a IA errou, pesquisa e conferência das consultas SQL.

## Decisões de arquitetura (ADRs)

- [`adr/0001-monolito-modular-ddd-e-fsd.md`](adr/0001-monolito-modular-ddd-e-fsd.md)
- [`adr/0002-postgres-flyway-e-jdbc.md`](adr/0002-postgres-flyway-e-jdbc.md)
- [`adr/0003-bom-preco-por-quartis.md`](adr/0003-bom-preco-por-quartis.md)
- [`adr/0004-modelo-da-planilha-do-piloto.md`](adr/0004-modelo-da-planilha-do-piloto.md)
