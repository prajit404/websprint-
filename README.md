# ReliefHub

ReliefHub is a disaster relief and food distribution management platform. The repository is organized as a React/Vite client and a Spring Boot API.

## Current implementation slice

- Responsive operational dashboard with role-aware navigation.
- Food assistance request intake and queue.
- Relief camp capacity/supplies view.
- Incident map presentation with explicit verified/user-reported distinction.
- React Leaflet/OpenStreetMap map centered on Coimbatore with road hazard markers for Avinashi Road, Trichy Road, Mettupalayam Road, and Pollachi Main Road.
- Spring Boot API contract for dashboard summary, incidents, camps, and food requests.
- MySQL-compatible Flyway schema and environment-based database credentials.
- Swagger UI at `/swagger-ui.html` when the API is running.

## Run locally

### Frontend

```bash
cd frontend
npm install
npm run dev
```

### Backend

Create a MySQL database and user, then run:

```bash
cd backend
$env:DB_URL="jdbc:mysql://localhost:3306/reliefhub"
$env:DB_USERNAME="reliefhub"
$env:DB_PASSWORD="change-me"
mvn spring-boot:run
```

The API listens on `http://localhost:8080`. The frontend is intentionally usable during API setup with a clearly separated demo data layer; the next integration slice will bind dashboard queries to the API service.

### Map data note

The Coimbatore hazard markers are seeded reported records for the UI workflow. They are not a live emergency feed. Production deployment should replace them with verified backend/API records before dispatching responders.

## Planned increments

1. Connect frontend queries/mutations to the API and add JWT authentication.
2. Add restaurant donations, allocation matching, and distribution records.
3. Add NGO/volunteer management and camp operations.
4. Add Leaflet/OpenStreetMap incident and hazard layers.
5. Add Razorpay order/signature verification, notifications, analytics, and test/deployment automation.
