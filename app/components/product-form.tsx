"use client";

import { useState } from "react";
import type { Product, ProductInput } from "@/lib/products";

type Props = {
  product: Product | null; // null means a new product
  onSave: (input: ProductInput) => Promise<string[]>; // returns the errors, if any
  onCancel: () => void;
};

const inputClass = "mt-1 block w-full rounded border border-stone-400 bg-white px-3 py-2 font-normal";

export function ProductForm({ product, onSave, onCancel }: Props) {
  const [errors, setErrors] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);

    setSaving(true);
    const newErrors = await onSave({
      name: String(values.get("name")),
      category: String(values.get("category")),
      price: Number(values.get("price")),
      stock: Number(values.get("stock")),
    });
    setSaving(false);
    setErrors(newErrors);
    if (newErrors.length === 0) form.reset();
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-lg border border-stone-300 bg-white p-5">
      <h2 className="text-lg font-semibold">{product ? `Edit ${product.name}` : "Add a product"}</h2>
      <div className="mt-4 grid gap-4 text-sm font-medium sm:grid-cols-2 lg:grid-cols-4">
        <label>
          Name
          <input name="name" required maxLength={100} defaultValue={product?.name} className={inputClass} />
        </label>
        <label>
          Category
          <input name="category" required maxLength={50} defaultValue={product?.category} className={inputClass} />
        </label>
        <label>
          Price (USD)
          <input
            name="price"
            type="number"
            required
            min="0"
            step="0.01"
            defaultValue={product?.price}
            className={inputClass}
          />
        </label>
        <label>
          Stock
          <input name="stock" type="number" required min="0" step="1" defaultValue={product?.stock} className={inputClass} />
        </label>
      </div>
      {errors.length > 0 && (
        <ul role="alert" className="mt-3 text-sm text-red-700">
          {errors.map((error) => (
            <li key={error}>{error}</li>
          ))}
        </ul>
      )}
      <div className="mt-4 flex gap-2">
        <button disabled={saving} className="rounded bg-blue-800 px-4 py-2 font-medium text-white disabled:opacity-60">
          {product ? "Save changes" : "Add product"}
        </button>
        {product && (
          <button type="button" onClick={onCancel} className="rounded border border-stone-400 px-4 py-2 font-medium">
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
