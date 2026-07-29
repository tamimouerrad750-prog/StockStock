# Stocklite Frontend (React + Vite)

Frontend for the Stocklite ASP.NET Core Web API (JWT auth, Products, Categories, Inventory, Stock Movements, Users, Dashboard).

## Setup

```bash
npm install
npm run dev
```

App runs at http://localhost:5173

## Connecting to your backend

Edit `vite.config.js` and set the `target` under `server.proxy['/api']` to your backend's URL
(e.g. `https://localhost:7000` or whatever port your ASP.NET Core app runs on). All frontend
requests to `/api/...` are proxied there in dev, so no CORS setup is needed while developing.

If you deploy the frontend separately from the backend (not via the dev proxy), you must:
1. Enable CORS in your ASP.NET Core `Program.cs` for your frontend's origin.
2. Change `baseURL` in `src/api/axios.js` to your backend's full API URL.

## Auth

- `POST /api/auth/login` is called with `{ email, password }`.
- The response `{ token, id, name, role }` is stored: JWT in `localStorage.token`,
  user info in `localStorage.user`.
- Every subsequent API call attaches `Authorization: Bearer <token>` via an axios interceptor.
- A 401 response anywhere clears the session and redirects to `/login`.

## Pages / Routes

| Route         | Backend endpoints used                                             |
|---------------|----------------------------------------------------------------------|
| `/login`      | `POST /api/auth/login`                                              |
| `/`           | `GET /api/dashboard/summary`                                        |
| `/products`   | `GET/POST /api/products`, `PUT/DELETE /api/products/{id}`           |
| `/categories` | `GET/POST /api/categories`                                          |
| `/inventory`  | `GET /api/inventory`, `GET /api/inventory/low-stock`                |
| `/movements`  | `POST /api/stock-movements/in|out|adjust`, `GET /api/stock-movements` |
| `/users`      | `POST /api/users`, `GET/PATCH /api/users/{id}`                      |

Note: `UsersController` has no "list all" endpoint in the backend, so the Users page
supports **create** and **find/update by ID** only. Add a `GET /api/users` (list) endpoint
on the backend if you want a full user table later — the frontend can then easily add it.

## Notes on request/response shapes

All DTOs used mirror exactly what your controllers expect (`LoginDto`, `ProductCreateDto`,
`ProductUpdateDto`, `CategoryCreateDto`, `StockMovementDto`, `StockAdjustDto`, `UserCreateDto`,
`UserUpdateDto`). Field casing is camelCase in JSON (ASP.NET Core's default), matching what
the axios calls send/expect.
