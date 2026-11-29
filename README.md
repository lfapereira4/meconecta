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

1. Copie o arquivo `.env.example` para `.env` e preencha: a senha do banco, a chave do login
   (`JWT_SECRET`, aleatória, com pelo menos 32 caracteres) e o e-mail do administrador (`ADMIN_EMAIL`):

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

Todo cadastro começa como **Aluno**. O acesso é feito com e-mail e senha (senha guardada com
BCrypt e sessão com token JWT). A API exige login em tudo, exceto no cadastro e no login.

- **Aluno:** solicita atendimento e acompanha o histórico dos seus chamados.
- **Profissional do NUAPE:** vê o painel de chamados, conclui ou cancela atendimentos.
- **Administrador:** gerencia as contas e promove alunos a Profissional. A conta de administrador
  é a que se cadastra com o e-mail definido em `ADMIN_EMAIL` no `.env`.

Para o primeiro acesso: cadastre-se no site com o e-mail do `ADMIN_EMAIL`, entre em **Usuários**
e promova as contas de quem atende pelo NUAPE.
