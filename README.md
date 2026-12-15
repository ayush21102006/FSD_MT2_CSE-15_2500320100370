# E-Commerce Management API

Backend REST API built with Node.js, Express and MongoDB. It provides product, shopping cart and order management, organized into routes, controllers, models and middleware with validation and consistent JSON error responses.

## Setup

1. Install Node.js 18 or newer. You do not need to install MongoDB locally if you use MongoDB Atlas.
2. Run `npm install` in this folder.
3. In Atlas, open your cluster and choose **Connect** → **Drivers** → **Node.js**. If Atlas prompts you, create a database user and allow your current IP address under Network Access. Those settings are managed in your Atlas account.
4. Copy the Atlas connection string. Replace `<db_password>` with the database user's password and include a database name, for example `ecommerce_management`, in the URI. Copy `.env.example` to `.env` and set `MONGODB_URI` to that completed URI. Keep `.env` private; it is ignored by Git. Never paste the real URI into chat or commit it to GitHub.
5. Run `npm run dev` (or `npm start`). The default API URL is `http://localhost:3000`.
6. Use Postman with `Content-Type: application/json` for requests with a body.

## Modules and endpoints

| Module | Method | Endpoint | Purpose |
| --- | --- | --- | --- |
| Products | POST | `/api/products` | Add a product |
| Products | GET | `/api/products` | List products |
| Products | GET | `/api/products/:id` | Get a product |
| Products | PUT | `/api/products/:id` | Update a product |
| Products | DELETE | `/api/products/:id` | Delete a product |
| Cart | POST | `/api/cart` | Add quantity of a product to a user's cart |
| Cart | GET | `/api/cart/:userName` | List a user's cart |
| Cart | PUT | `/api/cart/:id` | Set cart item quantity |
| Cart | DELETE | `/api/cart/:id` | Remove a cart item |
| Orders | POST | `/api/orders` | Place an order and reduce stock |
| Orders | GET | `/api/orders` | List orders |
| Orders | GET | `/api/orders/:id` | Get an order |
| Orders | PUT | `/api/orders/:id/status` | Update order status |

Product JSON fields: `productName`, `category`, `price`, `stock`, `description` (optional). Product name and category are required; price must be greater than zero and stock cannot be negative.

## Project structure

- `src/routes/` maps HTTP methods and URLs to controller functions.
- `src/controllers/` contains product, cart and order request logic.
- `src/models/` defines MongoDB collections and field validation.
- `src/middleware/` handles unknown routes and API errors.
- `src/config/` connects to MongoDB Atlas using the local environment file.

Cart request example:

```json
{"userName":"Asha","productId":"PRODUCT_ID","quantity":2}
```

Order request example:

```json
{"userName":"Asha","products":[{"productId":"PRODUCT_ID","quantity":2}]}
```

The order total is calculated from current product prices. Orders default to `Placed`; supported status values are `Placed`, `Shipped`, `Delivered` and `Cancelled`. Errors return JSON with appropriate HTTP status codes (including 400, 404, 409 and 500).

## Two-commit submission

The assignment asks for two meaningful commits, with both visible in the public repository history. The first commit should be the initial implementation at the halfway point. Before the final submission, review and push the final implementation as the second commit:

```bash
git status
git add .
git commit -m "Final assessment submission"
git push
```

Both commits should remain visible in the public repository history. Do not add `.env` or database passwords to GitHub. Submit the public repository URL before the exam ends.
