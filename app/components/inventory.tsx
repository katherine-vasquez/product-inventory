"use client";

import { useEffect, useState } from "react";
import type { Product, ProductInput } from "@/lib/products";
import { ProductForm } from "./product-form";

const LOW_STOCK = 5;
const CONNECTION_ERROR = "Could not reach the server. Try again.";

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

// Calls the API and returns its data or a list of errors.
async function callApi<T>(path: string, options?: RequestInit): Promise<{ data?: T; errors: string[] }> {
  try {
    const response = await fetch(path, options);
    const body = response.status === 204 ? undefined : await response.json();
    return response.ok ? { data: body, errors: [] } : { errors: body.errors };
  } catch {
    return { errors: [CONNECTION_ERROR] };
  }
}

function sortByName(products: Product[]) {
  return [...products].sort((a, b) => a.name.localeCompare(b.name));
}

export function Inventory() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [onlyLowStock, setOnlyLowStock] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);

  useEffect(() => {
    callApi<Product[]>("/api/products").then(({ data, errors }) => {
      setProducts(data ?? []);
      setError(errors.join(" "));
      setLoading(false);
    });
  }, []);

  async function saveProduct(input: ProductInput) {
    const { data, errors } = await callApi<Product>(editing ? `/api/products/${editing.id}` : "/api/products", {
      method: editing ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    if (data) {
      setProducts((current) => sortByName([...current.filter((product) => product.id !== data.id), data]));
      setEditing(null);
      setError("");
    }
    return errors;
  }

  async function deleteProduct(product: Product) {
    if (!confirm(`Delete ${product.name}?`)) return;
    const { errors } = await callApi(`/api/products/${product.id}`, { method: "DELETE" });
    setError(errors.join(" "));
    if (errors.length > 0) return;
    setProducts((current) => current.filter((item) => item.id !== product.id));
    if (editing?.id === product.id) setEditing(null);
  }

  const text = search.trim().toLowerCase();
  const visible = products.filter(
    (product) =>
      (product.name.toLowerCase().includes(text) || product.category.toLowerCase().includes(text)) &&
      (!onlyLowStock || product.stock <= LOW_STOCK),
  );

  return (
    <>
      {/* The key makes React start a clean form when the product changes. */}
      <ProductForm
        key={editing?.id ?? "new"}
        product={editing}
        onSave={saveProduct}
        onCancel={() => setEditing(null)}
      />

      <section className="mt-6 rounded-lg border border-stone-300 bg-white p-5">
        <div className="flex flex-wrap items-center gap-4">
          <h2 className="text-lg font-semibold">Products</h2>
          <input
            type="search"
            aria-label="Search by name or category"
            placeholder="Search by name or category"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="w-full rounded border border-stone-400 px-3 py-2 sm:ml-auto sm:w-64"
          />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={onlyLowStock} onChange={(event) => setOnlyLowStock(event.target.checked)} />
            Low stock only
          </label>
        </div>

        {error && (
          <p role="alert" className="mt-4 text-red-700">
            {error}
          </p>
        )}
        {loading && <p className="mt-4 text-stone-600">Loading products...</p>}
        {!loading && !error && visible.length === 0 && (
          <p className="mt-4 text-stone-600">
            {products.length === 0 ? "No products yet. Add the first one." : "No products match your search."}
          </p>
        )}

        {visible.length > 0 && (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left">
              <thead className="border-b border-stone-300 text-sm text-stone-600">
                <tr>
                  <th className="py-2 pr-4">Name</th>
                  <th className="py-2 pr-4">Category</th>
                  <th className="py-2 pr-4 text-right">Price</th>
                  <th className="py-2 pr-4 text-right">Stock</th>
                  <th className="py-2" aria-label="Actions" />
                </tr>
              </thead>
              <tbody>
                {visible.map((product) => (
                  <tr key={product.id} className="border-b border-stone-200 last:border-0">
                    <td className="py-3 pr-4 font-medium">{product.name}</td>
                    <td className="py-3 pr-4">{product.category}</td>
                    <td className="py-3 pr-4 text-right tabular-nums">{currency.format(product.price)}</td>
                    <td className="py-3 pr-4 text-right tabular-nums whitespace-nowrap">
                      {product.stock <= LOW_STOCK && (
                        <span className="mr-2 rounded bg-amber-100 px-2 py-0.5 text-sm text-amber-900">
                          {product.stock === 0 ? "Out of stock" : "Low"}
                        </span>
                      )}
                      {product.stock}
                    </td>
                    <td className="py-3 text-right whitespace-nowrap">
                      <button
                        aria-label={`Edit ${product.name}`}
                        onClick={() => setEditing(product)}
                        className="rounded px-2 py-1 text-blue-800 underline"
                      >
                        Edit
                      </button>
                      <button
                        aria-label={`Delete ${product.name}`}
                        onClick={() => deleteProduct(product)}
                        className="rounded px-2 py-1 text-red-700 underline"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
