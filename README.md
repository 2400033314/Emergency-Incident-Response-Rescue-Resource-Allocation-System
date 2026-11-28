# Mergency

Incident Response & Rescue Resource Allocation System built with React and Spring Boot microservices.

## Architecture

- `frontend`: React + Vite command dashboard
- `discovery-service`: Eureka service registry on `8761`
- `api-gateway`: Spring Cloud Gateway on `8080`; JWT validation and route forwarding
- `incident-service`: incident and allocation API on `8081`
- `auth-service`: JWT issuer and demo login endpoint on `8082`

## Run

Start the services with Maven from separate terminals:

```bash
cd backend/discovery-service && mvn spring-boot:run
cd backend/auth-service && mvn spring-boot:run
cd backend/incident-service && mvn spring-boot:run
cd backend/api-gateway && mvn spring-boot:run
```

Then run the React dashboard:

```bash
cd frontend
npm install
npm run dev
```

Demo credentials: `demo@mergency.io` / `mergency-demo`.

New operator accounts can be created at `http://localhost:5173/signup`. The auth service stores registrations as active accounts in the `mergency_auth` PostgreSQL database, so they can sign in immediately.

Before starting the backend services, configure `DB_PASSWORD` and `JWT_SECRET` in each terminal. Use the same `JWT_SECRET` value for the auth service and API gateway; it must be at least 32 bytes long.

```powershell
$env:DB_PASSWORD = "<your PostgreSQL password>"
$env:JWT_SECRET = "<your 32+ character signing secret>"
```
