# ADR 0002 — PostgreSQL + Flyway + Spring JDBC

- **Status:** aceita
- **Contexto:** protótipo precisa de banco relacional real, migrations versionadas e testes confiáveis; volume de dados pequeno; modelo com três tabelas.
- **Decisão:** PostgreSQL 18 (compose para desenvolvimento, Testcontainers para testes de integração), Flyway para schema e seed, Spring JDBC (`JdbcClient`) com SQL explícito em adaptadores. Sem ORM.
- **Por quê:** Flyway garante histórico de schema reproduzível e avaliação do modelo em SQL claro; `JdbcClient` elimina mapeamento ORM e mantém o domínio livre de anotações de persistência; Testcontainers exercita o mesmo banco da produção local, sem H2 ou mocks.
- **Consequências:** consultas e mapeamentos são manuais (poucos e explícitos); migrations precisam ser compatíveis com PostgreSQL; testes de integração exigem Docker disponível.
