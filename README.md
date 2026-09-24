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
