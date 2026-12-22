import assert from "node:assert/strict";
import { test } from "node:test";
import { parseId, validateProduct } from "../lib/products";

const valid = { name: "Desk lamp", category: "Lighting", price: 34.5, stock: 18 };

test("accepts a valid product and trims the text", () => {
  assert.deepEqual(validateProduct({ ...valid, name: "  Desk lamp " }), { data: valid });
});

test("ignores fields that are not part of a product", () => {
  assert.deepEqual(validateProduct({ ...valid, id: 99 }), { data: valid });
});

test("returns one error for each invalid field", () => {
  assert.equal(validateProduct({}).errors?.length, 4);
  assert.equal(validateProduct(null).errors?.length, 4);
});

test("rejects invalid prices", () => {
  for (const price of [-1, 1.999, "10", NaN, 100_000_000]) {
    assert.equal(validateProduct({ ...valid, price }).errors?.length, 1, String(price));
  }
  assert.ok(validateProduct({ ...valid, price: 0 }).data);
  assert.ok(validateProduct({ ...valid, price: 0.29 }).data);
});

test("rejects invalid stock", () => {
  for (const stock of [-1, 1.5, "3", null]) {
    assert.equal(validateProduct({ ...valid, stock }).errors?.length, 1, String(stock));
  }
});

test("accepts only positive whole numbers as ids", () => {
  assert.equal(parseId("7"), 7);
  for (const id of ["0", "-1", "1.5", "abc", ""]) assert.equal(parseId(id), null);
});
