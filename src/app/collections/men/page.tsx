"use client";

import { useEffect, useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProductCard from "@/components/products/ProductCard";
import type { Product } from "@/components/types";

interface Category {
  _id: string;
  name: string;
  slug: string;
}

interface ApiProduct extends Omit<Product, "id"> {
  _id: string;
}

export default function MenCollectionPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [categoryMissing, setCategoryMissing] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchCollection() {
      try {
        const categoriesResponse = await fetch("/api/categories", {
          signal: controller.signal,
        });
        if (!categoriesResponse.ok) {
          throw new Error("Failed to load the men's collection");
        }

        const categoriesData = await categoriesResponse.json();
        if (!categoriesData.success) {
          throw new Error("Failed to load the men's collection");
        }


        const menCategory = (categoriesData.data as Category[]).find((category) => {
          const normalizedName = category.name.toLowerCase().replace(/[^a-z]/g, "");
          const normalizedSlug = category.slug.toLowerCase().replace(/[^a-z]/g, "");

          return (
            normalizedName === "formen" || normalizedSlug === "formen"
          );
        });

        if (!menCategory) {
          setCategoryMissing(true);
          return;
        }

        const productsResponse = await fetch(
          `/api/products?category=${encodeURIComponent(menCategory._id)}&limit=20`,
          { signal: controller.signal }
        );
        if (!productsResponse.ok) {
          throw new Error("Failed to load the men's collection");
        }

        const productsData = await productsResponse.json();
        if (!productsData.success) {
          throw new Error("Failed to load the men's collection");
        }

        setProducts(
          (productsData.data as ApiProduct[]).map(({ _id, ...product }) => ({
            ...product,
            id: _id,
          }))
        );
      } catch (fetchError) {
        if (fetchError instanceof Error && fetchError.name === "AbortError") {
          return;
        }
        console.error("Failed to fetch men's collection:", fetchError);
        setError("We couldn't load the collection. Please try again later.");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchCollection();
    return () => controller.abort();
  }, []);

  return (
    <main className="min-h-screen flex flex-col bg-ink">
      <Header />

      <section className="max-w-7xl mx-auto px-6 lg:px-10 pt-16 pb-10 w-full">
        <span className="eyebrow">The Collection</span>
        <h1 className="font-display text-4xl sm:text-5xl text-ivory mt-4">
          Men&apos;s Fragrances
        </h1>
        <p className="text-smoke-light font-body leading-relaxed max-w-2xl mt-5">
          A considered collection of oud, attar, and lasting compositions —
          made to leave a quiet impression.
        </p>
      </section>

      <section className="max-w-7xl mx-auto px-6 lg:px-10 pb-20 w-full flex-1">
        {loading && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
            {[...Array(8)].map((_, index) => (
              <div
                key={index}
                className="aspect-square bg-ink-soft animate-pulse"
              />
            ))}
          </div>
        )}

        {!loading && error && (
          <p role="alert" className="text-smoke-light py-12 text-center">
            {error}
          </p>
        )}

        {!loading && !error && (categoryMissing || products.length === 0) && (
          <p className="text-smoke-light py-12 text-center">
            The men&apos;s collection is being prepared. Please check back soon.
          </p>
        )}

        {!loading && !error && products.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-12">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      <Footer />
    </main>
  );
}
