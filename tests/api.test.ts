// Tests the API handlers with a small in-memory replacement for the database.
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import * as item from "../app/api/products/[id]/route";
import * as collection from "../app/api/products/route";
import type { Product, ProductInput } from "../lib/products";

let rows: Product[];

function findRow(id: number) {
  const row = rows.find((product) => product.id === id);
  if (!row) throw Object.assign(new Error("Record not found"), { code: "P2025" });
  return row;
}

type Where = { where: { id: number } };

const fakePrisma = {
  product: {
    findMany: async () => rows,
    findUnique: async ({ where }: Where) => rows.find((product) => product.id === where.id) ?? null,
    create: async ({ data }: { data: ProductInput }) => {
      const row = { id: rows.length + 1, ...data };
      rows.push(row);
      return row;
    },
    update: async ({ where, data }: Where & { data: ProductInput }) => Object.assign(findRow(where.id), data),
    delete: async ({ where }: Where) => {
      const row = findRow(where.id);
      rows = rows.filter((product) => product !== row);
      return row;
    },
  },
};

const lamp = { name: "Desk lamp", category: "Lighting", price: 34.5, stock: 18 };

const request = (method: string, body?: unknown) =>
  new Request("http://localhost/api/products", { method, body: body === undefined ? undefined : JSON.stringify(body) });
const context = (id: string) => ({ params: Promise.resolve({ id }) });

beforeEach(() => {
  rows = [{ id: 1, ...lamp }];
  (globalThis as unknown as { prisma: unknown }).prisma = fakePrisma;
});

test("GET /api/products lists the products", async () => {
  const response = await collection.GET();
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), [{ id: 1, ...lamp }]);
});

test("POST /api/products creates a product", async () => {
  const response = await collection.POST(request("POST", { ...lamp, name: "Floor lamp" }));
  assert.equal(response.status, 201);
  assert.equal((await response.json()).id, 2);
});

test("POST /api/products rejects invalid data and invalid JSON", async () => {
  assert.equal((await collection.POST(request("POST", { ...lamp, price: -1 }))).status, 400);
  const broken = new Request("http://localhost/api/products", { method: "POST", body: "{" });
  assert.equal((await collection.POST(broken)).status, 400);
  assert.equal(rows.length, 1);
});

test("GET /api/products/:id returns the product, 404, or 400", async () => {
  assert.equal((await item.GET(request("GET"), context("1"))).status, 200);
  assert.equal((await item.GET(request("GET"), context("99"))).status, 404);
  assert.equal((await item.GET(request("GET"), context("abc"))).status, 400);
});

test("PUT /api/products/:id updates the product", async () => {
  const response = await item.PUT(request("PUT", { ...lamp, stock: 3 }), context("1"));
  assert.equal(response.status, 200);
  assert.equal(rows[0].stock, 3);
  assert.equal((await item.PUT(request("PUT", lamp), context("99"))).status, 404);
});

test("DELETE /api/products/:id deletes the product", async () => {
  assert.equal((await item.DELETE(request("DELETE"), context("1"))).status, 204);
  assert.equal(rows.length, 0);
  assert.equal((await item.DELETE(request("DELETE"), context("1"))).status, 404);
});
