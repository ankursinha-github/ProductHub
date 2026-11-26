# ProductHub

ProductHub is a full-stack product and inventory management application. Users create an account, sign in, and manage a private product catalog. The React interface communicates with a Spring Boot REST API backed by MySQL.

## Contents

- [Technology](#technology)
- [Features](#features)
- [Application flow](#application-flow)
- [Project structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Run locally](#run-locally)
- [Configuration](#configuration)
- [Frontend routes](#frontend-routes)
- [Backend API](#backend-api)
- [Product and error formats](#product-and-error-formats)
- [Database behavior](#database-behavior)
- [Validation and build](#validation-and-build)
- [Current limitations](#current-limitations)

## Technology

### Frontend

- JavaScript, React 19, and Vite
- React Router DOM for navigation and protected routes
- Axios for API requests and cookie-based sessions
- Lucide React for interface icons
- CSS for responsive layout, visual styling, and light/dark themes

### Backend

- Java (project targets Java 25) and Spring Boot 4
- Spring MVC REST controllers
- Spring Data JPA and Hibernate
- MySQL with the MySQL Connector/J driver
- Spring Security sessions, CSRF protection, and BCrypt password hashing
- Jakarta Bean Validation
- JUnit 5, Mockito, Spring Boot testing support, and H2 for tests

## Features

- Signup and sign-in with database-stored accounts and BCrypt-hashed passwords.
- HttpOnly session-cookie authentication; product routes require an authenticated user.
- Account-specific product catalogs: users can only list, view, create, update, and delete their own products.
- Dashboard statistics calculated from the signed-in user's products, plus recently added products and quick actions.
- Product catalog with server-side search, category/status filters, sorting, and pagination.
- Product details, create/edit forms, client and server validation, and confirmed deletion.
- Indian rupee formatting, readable timestamps, loading/error/empty states, and success notifications.
- Profile menu with sign-out and persistent light/dark theme selection.
- Responsive navigation, tables, forms, and layouts.
- Health endpoint at `/api/health`.

## Application flow

1. Start MySQL and the backend, then start the Vite frontend.
2. Visit `/signup` to create an account. The backend normalizes the email and stores only a BCrypt password hash.
3. Sign in at `/login`. The backend creates an authenticated server session and returns an HttpOnly session cookie.
4. The frontend restores an existing session by requesting `/api/auth/me`. It obtains a CSRF token from `/api/auth/csrf` and sends it in `X-CSRF-TOKEN` for state-changing requests.
5. After sign-in, the dashboard and product pages use the authenticated user's private catalog.
6. Use the profile menu to switch themes or sign out. The theme preference is stored in browser local storage; authentication credentials are not.

## Project structure

```text
ProductHub/
├── README.md
├── Backend/
│   └── producthub-backend/
│       ├── API.md
│       ├── pom.xml
│       └── src/
│           ├── main/java/com/producthub/
│           │   ├── config/       # CORS and Spring Security configuration
│           │   ├── controller/   # Health, authentication, and product endpoints
│           │   ├── dto/          # API request and response types
│           │   ├── entity/       # Product and user account entities
│           │   ├── exception/    # API errors and exception handling
│           │   ├── repository/   # Spring Data repositories
│           │   ├── security/     # Authenticated user details
│           │   └── service/      # Authentication and product business logic
│           └── test/             # Unit, MVC, repository, and auth integration tests
└── Frontend/
    ├── .env.example
    ├── package.json
    └── src/
        ├── api/          # Axios instance and auth/product API functions
        ├── components/   # Product form/table and shared UI components
        ├── contexts/     # Authentication and notification contexts
        ├── hooks/        # Shared React hooks
        ├── layouts/      # Authenticated application layout
        ├── pages/        # Dashboard, catalog, auth, editor, details, and 404
        └── utils/        # Formatting helpers
```

## Prerequisites

- JDK 25 or compatible newer Java runtime.
- MySQL 8.x running locally.
- Node.js and npm compatible with the installed Vite version.
- PowerShell (commands below use the Windows Maven wrapper).

Create the database once in MySQL if it does not already exist:

```sql
CREATE DATABASE producthub_db;
```

## Run locally

Run the backend and frontend in separate VS Code terminal windows. Keep both terminals open while using the app.

### 1. Start the backend

From a PowerShell terminal, run the following single line. It prompts securely for the MySQL password:

```powershell
Set-Location 'C:\Users\ankur.sinha\Documents\Personal\ProductHub\Backend\producthub-backend'; $env:DB_USERNAME='root'; $p=Read-Host 'MySQL password' -AsSecureString; $env:DB_PASSWORD=(New-Object System.Net.NetworkCredential('', $p)).Password; .\mvnw.cmd spring-boot:run
```

If your MySQL username is not `root`, change `DB_USERNAME`. The default database URL is `jdbc:mysql://localhost:3306/producthub_db`.

### 2. Start the frontend

In another PowerShell terminal:

```powershell
Set-Location 'C:\Users\ankur.sinha\Documents\Personal\ProductHub\Frontend'; npm ci; npm run dev
```

`npm ci` is normally needed only for a fresh checkout or after dependency changes. Open the Vite URL shown in the terminal, usually [http://localhost:5173](http://localhost:5173). Create an account at `/signup`, then sign in at `/login`.

## Configuration

### Backend

The backend reads these environment variables; defaults are shown:

| Variable | Default | Purpose |
|---|---|---|
| `DB_URL` | `jdbc:mysql://localhost:3306/producthub_db` | MySQL JDBC URL |
| `DB_USERNAME` | `root` | MySQL user |
| `DB_PASSWORD` | empty | MySQL password |
| `APP_CORS_ALLOWED_ORIGIN` | `http://localhost:5173` | Allowed browser origin |
| `SESSION_COOKIE_SECURE` | `false` | Set to `true` when using HTTPS |

These settings are defined in `Backend/producthub-backend/src/main/resources/application.properties`. Hibernate currently uses `ddl-auto=update`; use deliberate schema migrations and a production-specific configuration before deploying.

### Frontend

Copy `Frontend/.env.example` to `Frontend/.env` to override the API URL:

```dotenv
VITE_API_BASE_URL=http://localhost:8080/api
```

The local Vite origin is allowed by the backend CORS configuration. For deployment, configure the exact frontend origin and HTTPS cookie setting; do not use a wildcard origin with credentials.

## Frontend routes

| Route | Purpose | Access |
|---|---|---|
| `/login` | Sign in | Guest |
| `/signup` | Create an account | Guest |
| `/` | Inventory dashboard | Signed in |
| `/products` | Searchable, filterable, sortable product list | Signed in |
| `/products/new` | Add a product | Signed in |
| `/products/:id` | Product details | Signed in; owner only |
| `/products/:id/edit` | Edit a product | Signed in; owner only |

Unknown routes show a not-found page. Unauthenticated users are redirected to `/login`; after sign-in they return to the originally requested protected route.

## Backend API

Base URL: `http://localhost:8080`

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Health check |
| GET | `/api/auth/csrf` | Start session and obtain CSRF token |
| POST | `/api/auth/signup` | Create account |
| POST | `/api/auth/login` | Authenticate and create session |
| GET | `/api/auth/me` | Return the current account |
| POST | `/api/auth/logout` | Invalidate the current session |
| GET | `/api/products` | Search, filter, sort, and paginate the user's products |
| GET | `/api/products/{id}` | Get an owned product |
| POST | `/api/products` | Create a product (`201 Created` with `Location`) |
| PUT | `/api/products/{id}` | Update an owned product |
| DELETE | `/api/products/{id}` | Delete an owned product (`204 No Content`) |

The frontend automatically obtains and sends CSRF tokens for POST, PUT, and DELETE requests. Product routes return `401` if unauthenticated and `404` if the product does not belong to the current user or does not exist.

`GET /api/products` accepts:

| Parameter | Default | Notes |
|---|---|---|
| `search` | — | Matches product name or SKU |
| `category` | — | Category filter |
| `status` | — | `ACTIVE` or `INACTIVE` |
| `page` | `0` | Zero-based page |
| `size` | `10` | Maximum `100` |
| `sortBy` | `id` | `id`, `name`, `sku`, `category`, `price`, `quantity`, `manufacturer`, `status`, `createdAt`, or `updatedAt` |
| `direction` | `asc` | `asc` or `desc` |

Filters can be combined, for example:

```text
GET /api/products?search=laptop&category=Electronics&status=ACTIVE&page=0&size=10&sortBy=price&direction=asc
```

## Product and error formats

Signup request:

```json
{
  "name": "Asha Sharma",
  "email": "asha@example.com",
  "password": "at-least-8-characters"
}
```

Login request:

```json
{
  "email": "asha@example.com",
  "password": "at-least-8-characters"
}
```

Product create/update request:

```json
{
  "name": "Wireless Headphones",
  "sku": "AUDIO-WH-001",
  "description": "Noise-cancelling over-ear headphones",
  "category": "Electronics",
  "price": 7999.00,
  "quantity": 12,
  "manufacturer": "Acme",
  "status": "ACTIVE"
}
```

Product responses additionally include server-generated `id`, `createdAt`, and `updatedAt`. Valid statuses are `ACTIVE` and `INACTIVE`. Name and SKU are required; price must be greater than zero; quantity must be zero or greater. SKU is unique across the database.

The list endpoint returns a page object:

```json
{
  "content": [],
  "page": 0,
  "size": 10,
  "totalElements": 0,
  "totalPages": 0,
  "first": true,
  "last": true
}
```

API errors use the `timestamp`, `status`, `error`, `message`, `path`, and optional `fieldErrors` fields. Duplicate email/SKU errors use HTTP `409`; invalid credentials use `401`; validation failures use `400`; unexpected server failures use `500` without exposing internal details.

## Database behavior

- New accounts are stored in the `app_users` table. Passwords are BCrypt hashes, not plaintext.
- Products have a nullable `owner_id` relationship to an account; requests only query products belonging to the authenticated user.
- The first account to sign up is assigned all existing products that have no owner. This preserves existing rows, but means the first registrant receives those legacy products.
- Product SKUs remain globally unique, including across different accounts.
- Hibernate `ddl-auto=update` adds/updates schema without intentionally dropping product rows. Back up the database before applying schema changes and use a migration tool for production.

## Validation and build

From `Frontend/`:

```powershell
npm run lint
npm run build
```

From `Backend/producthub-backend/`:

```powershell
.\mvnw.cmd test
.\mvnw.cmd clean package
```

Backend tests use H2 and do not require a running MySQL server. The frontend lint and production build and the backend Maven test/package commands have been run during development.

## Current limitations

- No email verification, password reset/recovery, multi-factor authentication, or account deletion flow.
- Authentication uses a server session; changing browser/device or clearing cookies signs the user out.
- The first account to register claims all existing unowned product rows; decide ownership before allowing public registration on an existing production database.
- The local CORS origin and development `ddl-auto=update` defaults must be replaced with deployment-appropriate settings and managed migrations before production use.
