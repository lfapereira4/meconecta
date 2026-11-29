# meConecta

Plataforma de agendamento de atendimento psicopedagógico (NUAPE) para reduzir a evasão acadêmica.
Projeto da disciplina Startup Model Expert — Faculdade SENAC.

## Tecnologias

- **Backend:** Java 21, Spring Boot 4, Spring Data JPA, Spring Security
- **Frontend:** React (Vite) com React Router
- **Banco de dados:** PostgreSQL
- **Infraestrutura:** Docker e Docker Compose

## Como rodar com Docker (recomendado)

Pré-requisito: Docker Desktop instalado e aberto.

1. Copie o arquivo `.env.example` para `.env` e troque a senha do banco:

   ```
   copy .env.example .env
   ```

2. Suba tudo com um comando:

   ```
   docker compose up --build
   ```

3. Acesse:
   - Sistema: http://localhost:5173
   - API: http://localhost:8080
   - Banco (pgAdmin, opcional): `localhost`, porta `5434`, banco `meconecta`

Para parar: `docker compose down`. Para apagar também os dados do banco: `docker compose down -v`.

## Como rodar sem Docker (desenvolvimento)

Backend (precisa de um PostgreSQL com o banco `meconecta`). Variáveis opcionais:
`DB_HOST` (padrão `localhost`), `DB_PORT` (padrão `5433`), `DB_USERNAME` e `DB_PASSWORD`.

```
mvnw spring-boot:run
```

Frontend:

```
cd frontend
npm install
npm run dev
```

## Perfis de usuário

- **Aluno:** solicita atendimento e acompanha o histórico dos seus chamados.
- **Profissional do NUAPE:** vê o painel de chamados, conclui ou cancela atendimentos.

> Versão de demonstração: o login é feito apenas pelo e-mail, sem senha.
