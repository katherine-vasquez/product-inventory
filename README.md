# Product Inventory

A web app to keep track of products, prices, and stock, with its own REST API. Built with Next.js, TypeScript, Prisma, and MySQL.

![Product Inventory with five sample products](./screenshots/inventory.png)

## Features

- Add, edit, and delete products
- Search by name or category
- Labels for low stock (5 or fewer) and out of stock, with a filter to show only those
- Validation in the form and in the API
- Prices stored as exact decimals

## Tech stack

Next.js 16, React 19, TypeScript, Prisma 7, MySQL 8, and Tailwind CSS 4.

## Getting started

You need Node.js 22 or later and MySQL 8.

```bash
git clone https://github.com/katherine-vasquez/product-inventory.git
cd product-inventory
npm install
cp .env.example .env
```

Create an empty MySQL database and set `DATABASE_URL` in `.env`. Then create the table, add the sample products, and start the app:

```bash
npm run db:migrate
npm run db:seed
npm run dev
```

Open `http://localhost:3000`.

## API

| Method | Path | Description | Responses |
|---|---|---|---|
| GET | `/api/products` | List products | 200 |
| POST | `/api/products` | Create a product | 201, 400 |
| GET | `/api/products/:id` | Get one product | 200, 400, 404 |
| PUT | `/api/products/:id` | Replace a product's data | 200, 400, 404 |
| DELETE | `/api/products/:id` | Delete a product | 204, 400, 404 |

Example:

```bash
curl -X POST http://localhost:3000/api/products -H "Content-Type: application/json" \
  -d '{"name":"Desk lamp","category":"Lighting","price":34.5,"stock":18}'
```

Errors are returned as a list: `{"errors": ["Stock must be a whole number, 0 or more."]}`.

## Tests

```bash
npm test
```

The tests cover the validation rules and the API handlers. They replace the database with in-memory data, so they do not need MySQL.

## Project structure

```
app/api/          REST API
app/components/   Product form and product list
lib/              Database client, validation, and error responses
prisma/           Data model, migration, and sample products
tests/            Automated tests
```

## Not included

There is no login. Anyone who can open the app can change the products.
