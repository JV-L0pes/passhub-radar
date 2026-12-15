# ADR 0001 — Monolito modular com DDD no back e FSD no front

- **Status:** aceita
- **Contexto:** protótipo de radar de preços para um piloto da PassHub; time pequeno, prazo curto, escopo de um único domínio de negócio.
- **Decisão:** um único deploy de back-end Spring Boot, organizado como monolito modular com um contexto de domínio (`radar`) em camadas DDD (`domain`, `application`, `infrastructure`, `interfaces.rest`). SPA React com Feature-Sliced Design (`app`, `pages`, `widgets`, `features`, `entities`, `shared`).
- **Por quê:** microsserviços adicionariam custo operacional sem benefício no escopo; a separação por camadas e módulos mantém fronteiras claras e permite extrair um segundo contexto (ex.: alertas, ingestão) quando fizer sentido. FSD mantém o front previsível e evita imports cruzados.
- **Consequências:** um processo para o back e um bundle para o front; acoplamento controlado por regras de dependência; testes de integração mais simples (um contexto Spring, um banco).
