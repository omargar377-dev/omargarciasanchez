"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";

type Product = {
  id: string;
  nombre: string;
  detalle: string;
  precio: number;
  createdAt: number;
};

const STORAGE_KEY = "products-app:products";

function safeParseProducts(raw: string | null): Product[] {
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];

    return parsed
      .map((p) => {
        if (!p || typeof p !== "object") return null;
        const obj = p as Record<string, unknown>;

        const nombre = typeof obj.nombre === "string" ? obj.nombre : null;
        const detalle = typeof obj.detalle === "string" ? obj.detalle : null;
        const precio = typeof obj.precio === "number" ? obj.precio : null;
        const id = typeof obj.id === "string" ? obj.id : null;
        const createdAt =
          typeof obj.createdAt === "number" ? obj.createdAt : Date.now();

        if (!nombre || !detalle || precio == null || precio < 0 || !id) {
          return null;
        }

        return { id, nombre, detalle, precio, createdAt } satisfies Product;
      })
      .filter((p): p is Product => p !== null);
  } catch {
    return [];
  }
}

function formatNumber(value: number) {
  return value.toLocaleString("es-ES", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export default function Home() {
  const formatter = useMemo(() => formatNumber, []);

  const [products, setProducts] = useState<Product[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const [nombre, setNombre] = useState("");
  const [detalle, setDetalle] = useState("");
  const [precioStr, setPrecioStr] = useState("");

  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Cargar datos persistidos al montar (solo en navegador).
    const loaded = safeParseProducts(window.localStorage.getItem(STORAGE_KEY));

    // Diferimos los setState para evitar el warning de cascadas de renders.
    setTimeout(() => {
      setProducts(loaded);
      setHydrated(true);
    }, 0);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
  }, [products, hydrated]);

  const precio = Number(precioStr);
  const canSubmit =
    nombre.trim().length > 0 &&
    detalle.trim().length > 0 &&
    Number.isFinite(precio) &&
    precio >= 0;

  function createId() {
    if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
      return crypto.randomUUID();
    }
    return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const trimmedNombre = nombre.trim();
    const trimmedDetalle = detalle.trim();

    if (!trimmedNombre) return setError("El nombre del producto es obligatorio.");
    if (!trimmedDetalle)
      return setError("El detalle o descripción es obligatorio.");
    if (!Number.isFinite(precio))
      return setError("El valor o precio debe ser numérico.");
    if (precio < 0) return setError("El precio no puede ser negativo.");

    const newProduct: Product = {
      id: createId(),
      nombre: trimmedNombre,
      detalle: trimmedDetalle,
      precio,
      createdAt: Date.now(),
    };

    setProducts((prev) => [newProduct, ...prev]);
    setNombre("");
    setDetalle("");
    setPrecioStr("");
  }

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-950 dark:bg-black dark:text-zinc-50">
      <footer className="bg-blue-600 px-4 py-4 text-white">
        <div className="mx-auto max-w-5xl text-sm">
          omar garcia sanchez 6cpgm
        </div>
      </footer>

      <header className="px-4 pt-10 pb-6">
        <div className="mx-auto max-w-5xl">
          <h1 className="text-3xl font-semibold tracking-tight">Alta de Productos</h1>
          <p className="mt-2 text-zinc-600 dark:text-zinc-300">
            Completa el formulario y agrega productos. Los verás listados a la derecha.
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 pb-12">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <section className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm transition-transform duration-300 hover:-translate-y-0.5 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-950">
            <h2 className="text-xl font-semibold">Formulario de alta</h2>

            <form onSubmit={onSubmit} className="mt-4 flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium" htmlFor="nombre">
                  Nombre del producto
                </label>
                <input
                  id="nombre"
                  type="text"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Ej. Silla de oficina"
                  className="h-10 rounded-lg border border-zinc-300 bg-white px-3 text-zinc-950 outline-none transition-all duration-200 focus:scale-[1.01] focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:focus:border-blue-400 dark:focus:ring-blue-900"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium" htmlFor="detalle">
                  Detalle o descripción
                </label>
                <textarea
                  id="detalle"
                  value={detalle}
                  onChange={(e) => setDetalle(e.target.value)}
                  placeholder="Describe las características del producto..."
                  rows={4}
                  className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-950 outline-none transition-all duration-200 focus:scale-[1.01] focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:focus:border-blue-400 dark:focus:ring-blue-900"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium" htmlFor="precio">
                  Valor o precio
                </label>
                <input
                  id="precio"
                  type="number"
                  inputMode="decimal"
                  step="0.01"
                  value={precioStr}
                  onChange={(e) => setPrecioStr(e.target.value)}
                  placeholder="0.00"
                  className="h-10 rounded-lg border border-zinc-300 bg-white px-3 text-zinc-950 outline-none transition-all duration-200 focus:scale-[1.01] focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:focus:border-blue-400 dark:focus:ring-blue-900"
                />
              </div>

              {error ? (
                <p className="text-sm font-medium text-red-600 dark:text-red-400">
                  {error}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={!canSubmit}
                className="mt-2 h-11 rounded-lg bg-zinc-950 px-4 font-medium text-white transition-all duration-200 hover:-translate-y-0.5 hover:scale-[1.01] hover:bg-zinc-800 active:translate-y-0 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-50 dark:text-black dark:hover:bg-white"
              >
                Agregar producto
              </button>
            </form>
          </section>

          <section className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-xl font-semibold">Productos dados de alta</h2>
              <span className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-sm text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
                {products.length}
              </span>
            </div>

            <div className="mt-4 flex flex-col gap-3">
              {products.length === 0 ? (
                <p className="text-sm text-zinc-600 dark:text-zinc-300">
                  No hay productos registrados todavía.
                </p>
              ) : (
                products.map((p) => (
                  <article
                    key={p.id}
                    className="rounded-lg border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900"
                  >
                    <h3 className="text-base font-semibold">{p.nombre}</h3>
                    <p className="mt-1 whitespace-pre-wrap text-sm text-zinc-700 dark:text-zinc-300">
                      {p.detalle}
                    </p>
                    <div className="mt-3 text-sm font-medium">
                      Precio:{" "}
                      <span className="font-semibold">{formatter(p.precio)}</span>
                    </div>
                  </article>
                ))
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
