# ProductHub Backend API

Base URL: `http://localhost:8080`

## Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Health check |
| GET | `/api/auth/csrf` | Start session and obtain CSRF token |
| POST | `/api/auth/signup` | Create account |
| POST | `/api/auth/login` | Sign in and create session |
| GET | `/api/auth/me` | Get current account |
| POST | `/api/auth/logout` | End current session |
| GET | `/api/products` | Search, filter, sort, and paginate products |
| GET | `/api/products/{id}` | Get a product |
| POST | `/api/products` | Create a product |
| PUT | `/api/products/{id}` | Replace a product |
| DELETE | `/api/products/{id}` | Delete a product |

Authentication uses an HttpOnly session cookie. Call `/api/auth/csrf` first, then include its `token` value in the `X-CSRF-TOKEN` header on POST requests. The React app does this automatically. Signup JSON is `{"name":"Your name","email":"you@example.com","password":"at-least-8-characters"}`; login JSON is `{"email":"you@example.com","password":"your-password"}`. Passwords are stored as BCrypt hashes. Product endpoints require a signed-in account; each account can only access its own products.

On the first account signup, existing products that have no owner are assigned to that account. The schema update adds a nullable `owner_id` column and preserves product rows. For deployment, configure `APP_CORS_ALLOWED_ORIGIN` and set `SESSION_COOKIE_SECURE=true` when serving over HTTPS.

`GET /api/products` supports `search`, `category`, `status`, `page`, `size`, `sortBy`, and `direction`.
Sortable fields are `id`, `name`, `sku`, `category`, `price`, `quantity`, `manufacturer`, `status`, `createdAt`, and `updatedAt`.
Default pagination is page `0` and size `10`; maximum size is `100`.
Status values are `ACTIVE` and `INACTIVE`. Sort direction is `asc` or `desc`.

## POST request

```json
{
  "name": "Gaming Laptop",
  "sku": "LAP-GAMING-001",
  "description": "High-performance gaming laptop",
  "category": "Electronics",
  "price": 1299.99,
  "quantity": 8,
  "manufacturer": "Acme",
  "status": "ACTIVE"
}
```

Returns `201 Created` with a `Location` header and the created product response.

## PUT request

The same request fields are accepted. Timestamps and ID are server-managed and cannot be supplied through the request.

## Paginated response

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
