# API de Productos

API REST para la administración de productos, desarrollada con Next.js y Prisma como parte del parcial de Backend.

## Modelo de datos

Cada producto tiene:
- id
- nombre
- precio
- stock
- categoria

## Endpoints

- `GET /api/products` — Obtener todos los productos
- `POST /api/products` — Crear un nuevo producto
- `GET /api/products/:id` — Obtener un producto específico
- `DELETE /api/products/:id` — Eliminar un producto

## Tecnologías

- Next.js
- Prisma ORM
- MySQL

## Cómo correrlo localmente

```bash
npm install
npm run dev
```

Crea un archivo `.env` con la variable `DATABASE_URL` apuntando a tu base de datos MySQL.
