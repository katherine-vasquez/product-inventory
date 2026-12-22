export type ProductInput = {
  name: string;
  category: string;
  price: number;
  stock: number;
};

export type Product = ProductInput & { id: number };

type ValidationResult = { data: ProductInput; errors?: never } | { data?: never; errors: string[] };

const MAX_PRICE = 99_999_999.99;
const MAX_INT = 2_147_483_647; // largest value of a MySQL INT column

function hasTwoDecimalsOrLess(value: number) {
  return Number(value.toFixed(2)) === value;
}

// Checks the data sent to the API and returns a clean product or a list of errors.
export function validateProduct(body: unknown): ValidationResult {
  const input = (typeof body === "object" && body !== null ? body : {}) as Record<string, unknown>;
  const name = typeof input.name === "string" ? input.name.trim() : "";
  const category = typeof input.category === "string" ? input.category.trim() : "";
  const { price, stock } = input;
  const errors: string[] = [];

  if (name === "" || name.length > 100) errors.push("Name is required and can have up to 100 characters.");
  if (category === "" || category.length > 50) errors.push("Category is required and can have up to 50 characters.");
  if (typeof price !== "number" || !(price >= 0 && price <= MAX_PRICE) || !hasTwoDecimalsOrLess(price)) {
    errors.push("Price must be 0 or more, with up to two decimals.");
  }
  if (typeof stock !== "number" || !Number.isInteger(stock) || stock < 0 || stock > MAX_INT) {
    errors.push("Stock must be a whole number, 0 or more.");
  }

  if (errors.length > 0) return { errors };
  return { data: { name, category, price: price as number, stock: stock as number } };
}

// Returns the id as a number, or null if it is not a positive whole number.
export function parseId(value: string) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 && id <= MAX_INT ? id : null;
}

// Prisma returns prices as Decimal objects. The API sends them as numbers.
export function toProduct(row: Omit<Product, "price"> & { price: unknown }): Product {
  return { id: row.id, name: row.name, category: row.category, price: Number(row.price), stock: row.stock };
}
