import { Inventory } from "./components/inventory";

export default function Home() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-3xl font-bold">Product Inventory</h1>
      <p className="mt-2 mb-8 text-stone-600">Keep track of products, prices, and stock.</p>
      <Inventory />
    </main>
  );
}
