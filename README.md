# CorretorPro

Real estate CRM for brokers (sales and rentals).

## Structure

```
corretor-pro/
  backend/            Spring Boot 4 + Java 21 + PostgreSQL + Flyway
  frontend/           Angular + Zard UI + Tailwind (coming next)
  docker-compose.yml  Local PostgreSQL
```

## Running locally

```bash
# 1. Database
docker compose up -d

# 2. Backend (http://localhost:8080)
cd backend
./mvnw spring-boot:run
```

Health check: http://localhost:8080/actuator/health

## Conventions

- Code (classes, variables, tables, columns) in **English**.
- Backend organized **by layer** under `br.com.corretorpro`:
  `config`, `controller`, `dto`, `entity` (+ `entity/enums`), `exception`, `repository`, `security`, `service`.
- Database schema versioned **only** via Flyway (`backend/src/main/resources/db/migration`),
  naming: `V{n}__description.sql`. Hibernate runs with `ddl-auto: validate`.
