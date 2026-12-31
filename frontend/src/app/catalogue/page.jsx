"use client";

import React, { useState, useMemo, useEffect, Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { Search, ChevronRight, Sparkles, X } from "lucide-react";
import { getSavedDesigns, saveDesigns } from "../../lib/celouraData";
import { getAllDesignsApi } from "../../lib/api";

const CATEGORIES = [
  "All",
  "Frocks & Gowns",
  "Saree Blouses",
  "Designer Skirts",
  "Couture Blouses",
  "Bridal Lehengas",
];

const INITIAL_VISIBLE = 12;
const LOAD_MORE_STEP = 8;

function CatalogueContent() {
  const searchParams = useSearchParams();
  const initialCategoryParam = searchParams.get("category");

  const [designs, setDesigns] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE);

  useEffect(() => {
    const cached = getSavedDesigns();
    if (cached.length > 0) {
      setDesigns(cached);
    }
    getAllDesignsApi()
      .then((remoteDesigns) => {
        if (Array.isArray(remoteDesigns)) {
          setDesigns(remoteDesigns);
          saveDesigns(remoteDesigns);
        }
      })
      .catch((err) => {
        console.warn("Could not load backend designs for collection:", err);
      });

    if (initialCategoryParam) {
      setSelectedCategory(initialCategoryParam);
    }
  }, [initialCategoryParam]);

  useEffect(() => {
    setVisibleCount(INITIAL_VISIBLE);
  }, [selectedCategory, searchQuery]);

  const filteredDesigns = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return designs.filter((item) => {
      const matchesCategory =
        selectedCategory === "All" || item.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!q) return true;
      return (
        (item.title || "").toLowerCase().includes(q) ||
        (item.category || "").toLowerCase().includes(q) ||
        (item.fabric || "").toLowerCase().includes(q) ||
        (item.color || "").toLowerCase().includes(q) ||
        (item.description || "").toLowerCase().includes(q)
      );
    });
  }, [designs, selectedCategory, searchQuery]);

  const visibleDesigns = filteredDesigns.slice(0, visibleCount);
  const hasMore = visibleCount < filteredDesigns.length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Page Header */}
      <div className="text-center max-w-2xl mx-auto mb-10">
        <h1 className="font-cinzel text-4xl sm:text-5xl font-black tracking-tight text-white">
          Our <span className="text-amber-400">Collection</span>
        </h1>
        <p className="mt-3 text-xs sm:text-sm text-zinc-400">
          Select your favorite design. We will cut and stitch it perfectly to fit your shape.
        </p>
      </div>

      {/* Compact Filter Bar (Search + Category Pills) */}
      <div className="mb-10 rounded-2xl border border-zinc-800/90 bg-[#0d0d12] p-3.5 sm:p-4 shadow-xl">
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
          {/* Search Input */}
          <div className="relative w-full md:w-56 shrink-0">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-zinc-800 bg-zinc-950 pl-10 pr-8 py-2 text-xs text-white placeholder-zinc-500 focus:border-amber-400 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Category Pill Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            {CATEGORIES.map((category) => {
              const isSelected = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`rounded-lg px-3.5 py-2 text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                    isSelected
                      ? "bg-amber-400 text-black shadow-gold-sm"
                      : "border border-zinc-800 bg-zinc-950 text-zinc-300 hover:border-amber-400/50 hover:text-white"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Product Grid */}
      {filteredDesigns.length === 0 ? (
        <div className="rounded-2xl border border-zinc-800 bg-[#0d0d12] p-14 text-center space-y-3">
          <Sparkles className="h-7 w-7 text-amber-400/70 mx-auto" />
          <h3 className="font-cinzel text-base font-bold text-white">
            No Designs Found
          </h3>
          <p className="text-xs text-zinc-400 max-w-md mx-auto">
            No designs match your current filter. Try resetting your search or browse another category.
          </p>
          {(selectedCategory !== "All" || searchQuery) && (
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("All");
                setSearchQuery("");
              }}
              className="btn-gold rounded-full px-5 py-2 text-xs font-bold uppercase tracking-wider text-black"
            >
              Show All Designs
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {visibleDesigns.map((item) => {
              const numericPrice = Number(item.price || 0);
              const displayPrice =
                numericPrice > 0
                  ? `LKR ${numericPrice.toLocaleString()}.00`
                  : item.priceFormatted || "LKR 0.00";

              return (
                <Link
                  key={item.id}
                  href={`/product/${encodeURIComponent(item.id)}`}
                  className="group flex flex-col justify-between rounded-2xl border border-zinc-800/90 bg-[#0d0d12] overflow-hidden transition-all duration-300 hover:border-amber-400/50 hover:shadow-[0_12px_35px_rgba(212,175,55,0.12)] cursor-pointer"
                >
                  <div>
                    {/* Product Image */}
                    <div className="relative aspect-[3/4] w-full overflow-hidden bg-zinc-950">
                      <Image
                        src={item.image}
                        alt={item.title}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 280px"
                        className="object-cover object-top transition-transform duration-700 group-hover:scale-105"
                      />
                      {item.featured && (
                        <span className="absolute top-3 left-3 rounded-md bg-amber-400 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-black shadow-sm">
                          Featured
                        </span>
                      )}
                    </div>

                    {/* Product Info */}
                    <div className="p-4 pb-2 space-y-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 block">
                        {item.category}
                      </span>
                      <h3 className="font-cinzel text-sm sm:text-base font-bold text-white group-hover:text-amber-200 transition-colors line-clamp-2 leading-snug min-h-[2.4rem]">
                        {item.title}
                      </h3>
                      <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed min-h-[2rem]">
                        {item.description ||
                          `${item.fabric || "Premium Fabric"}${item.color ? ` • ${item.color}` : ""}`}
                      </p>
                    </div>
                  </div>

                  {/* Price & Arrow Footer */}
                  <div className="px-4 pb-4 pt-2.5 flex items-center justify-between border-t border-zinc-800/70 mt-1">
                    <div>
                      <span className="text-[10px] text-zinc-500 block">Starts from</span>
                      <span className="font-sans text-sm font-extrabold text-white">
                        {displayPrice}
                      </span>
                    </div>
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-400 text-black transition-transform group-hover:translate-x-0.5 shadow-gold-sm shrink-0">
                      <ChevronRight className="h-4 w-4 stroke-[2.5]" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Load More Button */}
          {hasMore && (
            <div className="mt-10 text-center">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + LOAD_MORE_STEP)}
                className="inline-flex items-center justify-center rounded-xl bg-white px-8 py-3 text-xs font-extrabold uppercase tracking-wider text-black hover:bg-amber-300 transition-colors shadow-gold-sm cursor-pointer"
              >
                Load More
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function CataloguePage() {
  return (
    <Suspense
      fallback={
        <div className="p-12 text-center text-amber-300 font-cinzel">
          Loading Our Collection...
        </div>
      }
    >
      <CatalogueContent />
    </Suspense>
  );
}
