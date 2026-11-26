# ProductHub Frontend

The frontend is documented in the project-level [ProductHub README](../README.md), including the application flow, API contract, configuration, and steps for running both frontend and backend.

## Frontend commands

Install dependencies after a fresh checkout:

```powershell
npm ci
```

Start the Vite development server:

```powershell
npm run dev
```

Validate the frontend:

```powershell
npm run lint
npm run build
```

The frontend API base URL defaults to `http://localhost:8080/api`. Copy `.env.example` to `.env` to override it.
