"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Scissors,
  Gem,
  ShieldCheck,
  Truck,
  Headphones,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Star,
  Sparkles,
  X,
  MessageCircle,
  Heart,
  Layers,
  Shirt,
  Crown,
} from "lucide-react";
import {
  BUSINESS_INFO,
  getSavedDesigns,
  saveDesigns,
  getSavedDesignRatings,
  saveDesignRating,
} from "../lib/celouraData";
import { getAllDesignsApi, createReviewApi } from "../lib/api";

const HERO_SLIDES = [
  {
    eyebrow: "The New Bespoke Essential",
    titleLine1: "MAKE IT YOURS",
    titleLine2: "DARE TO BE DIFFERENT",
    subtitle:
      "Handcrafted custom frocks, designer skirts, saree blouses & bridal lehengas tailored to your exact measurements.",
    ctaLabel: "ORDER NOW",
    ctaHref: "/order",
    image: "/images/hero-model.jpg",
    imageAlt: "Celoura Bespoke Haute Couture Dress",
  },
  {
    eyebrow: "Bridal & Festive Couture",
    titleLine1: "CRAFTED FOR YOU",
    titleLine2: "TIMELESS ELEGANCE",
    subtitle:
      "Experience royal silhouettes, pure raw silk, and intricate Aari Zari handwork made exclusively in Akuressa.",
    ctaLabel: "EXPLORE COLLECTION",
    ctaHref: "/catalogue",
    image: "/images/hero-lehenga.jpg",
    imageAlt: "Celoura Bridal Lehenga Collection",
  },
  {
    eyebrow: "AI Personal Styling",
    titleLine1: "FIND YOUR FIT",
    titleLine2: "DESIGNED YOUR WAY",
    subtitle:
      "Answer 6 quick questions and let our AI Stylist recommend your ideal dress cut, neckline, and color palette.",
    ctaLabel: "TRY AI STYLIST",
    ctaHref: "/recommendations",
    image: "/images/bridal-gold.jpg",
    imageAlt: "Celoura Gold Couture Dress",
  },
];

const CATEGORY_CARDS = [
  { key: "Frocks & Gowns", label: "FROCKS & GOWNS" },
  { key: "Saree Blouses", label: "SAREE BLOUSES" },
  { key: "Designer Skirts", label: "DESIGNER SKIRTS" },
  { key: "Couture Blouses", label: "COUTURE BLOUSES" },
  { key: "Bridal Lehengas", label: "BRIDAL LEHENGAS" },
];

export default function HomePage() {
  const [heroIndex, setHeroIndex] = useState(0);
  const [selectedDesignModal, setSelectedDesignModal] = useState(null);
  const [activeCategoryFilter, setActiveCategoryFilter] = useState("all");
  const [designs, setDesigns] = useState([]);
  const [designRatings, setDesignRatings] = useState({});
  const [hoverRating, setHoverRating] = useState({});
  const [justRatedId, setJustRatedId] = useState(null);

  const handleRateDesign = async (design, ratingValue) => {
    const updated = saveDesignRating(design.id, ratingValue);
    setDesignRatings((prev) => ({
      ...prev,
      [design.id]: updated,
    }));
    setJustRatedId(design.id);
    setTimeout(() => setJustRatedId(null), 2500);

    try {
      await createReviewApi({
        designId: design.id,
        designTitle: design.title,
        garmentCategory: design.category,
        rating: ratingValue,
        reviewTitle: `Patron Rating for ${design.title}`,
        comment: `Direct rating of ${ratingValue} stars given in design card.`,
        customerName: "Atelier Patron",
        verifiedPurchase: true,
      });
    } catch (err) {
      console.warn("Backend rating save warning:", err);
    }
  };

  useEffect(() => {
    const cached = getSavedDesigns();
    if (cached.length > 0) setDesigns(cached);
    const cachedRatings = getSavedDesignRatings();
    if (cachedRatings && Object.keys(cachedRatings).length > 0) {
      setDesignRatings(cachedRatings);
    }
    getAllDesignsApi()
      .then((remoteDesigns) => {
        if (Array.isArray(remoteDesigns)) {
          setDesigns(remoteDesigns);
          saveDesigns(remoteDesigns);
        }
      })
      .catch((err) => {
        console.warn("Could not load backend designs on homepage:", err);
      });
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const currentSlide = HERO_SLIDES[heroIndex];

  const newArrivals = designs.slice(0, 4);
  const featuredBase =
    activeCategoryFilter === "all"
      ? designs
      : designs.filter((d) => d.category === activeCategoryFilter);
  const featuredCreations = featuredBase.slice(0, 8);
  const mostViewed = (designs.length > 4 ? designs.slice(-4) : designs).slice(0, 4);
  const spotlightDesign = designs[0] || null;

  const renderDesignCard = (item, badgeLabel) => {
    const ratingData = designRatings[item.id] || {
      rating: item.rating || 5.0,
      count: item.ratingCount || 1,
    };
    const itemRating = ratingData.rating || 5.0;

    return (
      <Link
        key={`${badgeLabel}-${item.id}`}
        href={`/product/${encodeURIComponent(item.id)}`}
        className="group flex flex-col justify-between rounded-2xl border border-zinc-800/90 bg-[#0d0d12] overflow-hidden transition-all duration-300 hover:border-amber-400/50 hover:shadow-[0_12px_35px_rgba(212,175,55,0.12)] cursor-pointer"
      >
        <div>
          <div className="relative aspect-[3/4] w-full overflow-hidden bg-zinc-950">
            <Image
              src={item.image}
              alt={item.title}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 280px"
              className="object-cover object-top transition-transform duration-700 group-hover:scale-105"
            />
            {badgeLabel && (
              <span className="absolute top-3 left-3 rounded-md bg-amber-400 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-black shadow-sm">
                {badgeLabel}
              </span>
            )}
            <span className="absolute top-3 right-3 rounded-md bg-black/80 px-2 py-0.5 text-[10px] font-bold text-amber-300 border border-amber-400/30 backdrop-blur-sm flex items-center gap-1">
              <Star className="h-2.5 w-2.5 fill-amber-400 text-amber-400" />
              <span>{itemRating.toFixed(1)}</span>
            </span>

            {/* Hover overlay button */}
            <div className="absolute inset-0 bg-black/35 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <span className="rounded-lg bg-black/85 border border-amber-400/50 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-300">
                View Details & Order
              </span>
            </div>
          </div>

          <div className="p-4 pb-2 space-y-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 block">
              {item.category}
            </span>
            <h3 className="font-cinzel text-sm sm:text-base font-bold text-white group-hover:text-amber-200 transition-colors line-clamp-1">
              {item.title}
            </h3>
            <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed min-h-[2rem]">
              {item.description || `${item.fabric || "Luxury Fabric"} • ${item.silhouette || "Custom Tailored"}`}
            </p>
          </div>
        </div>

        <div className="px-4 pb-4 pt-2 flex items-center justify-between border-t border-zinc-800/70 mt-1">
          <div>
            <span className="text-[10px] text-zinc-500 block">Starts from</span>
            <span className="font-sans text-sm font-extrabold text-amber-300">
              {item.priceFormatted || `LKR ${Number(item.price || 0).toLocaleString()}`}
            </span>
          </div>
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-400 text-black transition-transform group-hover:translate-x-0.5 shadow-gold-sm">
            <ChevronRight className="h-4 w-4 stroke-[2.5]" />
          </span>
        </div>
      </Link>
    );
  };

  return (
    <div className="relative overflow-hidden bg-[#060608] text-white">
      {/* 1. HERO BANNER CAROUSEL */}
      <section className="relative mx-auto max-w-7xl px-4 pt-6 pb-8 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-amber-500/25 bg-[#0c0c12] shadow-2xl min-h-[420px] sm:min-h-[480px] flex items-center">
          {/* Background Image */}
          <div className="absolute inset-0 z-0">
            <Image
              src={currentSlide.image}
              alt={currentSlide.imageAlt}
              fill
              priority
              sizes="(max-width: 1280px) 100vw, 1280px"
              className="object-cover object-center transition-all duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#07070a] via-[#07070a]/85 to-black/25" />
          </div>

          {/* Left/Right Carousel Arrows */}
          <button
            type="button"
            onClick={() =>
              setHeroIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
            }
            aria-label="Previous slide"
            className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-amber-400/40 bg-black/70 text-amber-300 hover:bg-amber-400 hover:text-black transition-all"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setHeroIndex((prev) => (prev + 1) % HERO_SLIDES.length)}
            aria-label="Next slide"
            className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-amber-400/40 bg-black/70 text-amber-300 hover:bg-amber-400 hover:text-black transition-all"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          {/* Hero Text Content */}
          <div className="relative z-10 max-w-xl px-10 sm:px-16 py-12 space-y-4">
            <span className="font-script text-3xl sm:text-4xl text-[#f3d995] block">
              {currentSlide.eyebrow}
            </span>

            <h1 className="font-cinzel text-3xl sm:text-5xl font-black tracking-tight leading-[1.08] text-white">
              {currentSlide.titleLine1}
              <span className="block gold-text-gradient mt-1">
                {currentSlide.titleLine2}
              </span>
            </h1>

            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed max-w-md">
              {currentSlide.subtitle}
            </p>

            <Link
              href="/catalogue"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300 hover:text-amber-200 transition-colors"
            >
              <span>Discover the Collection</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <Link
                href={currentSlide.ctaHref}
                className="btn-gold inline-flex items-center gap-2 rounded-lg px-7 py-3 text-xs font-extrabold uppercase tracking-wider text-black shadow-gold-md"
              >
                <span>{currentSlide.ctaLabel}</span>
              </Link>
              <Link
                href="/recommendations"
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/50 bg-black/60 px-5 py-3 text-xs font-semibold text-amber-200 hover:bg-amber-400/15 transition-colors"
              >
                <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                <span>AI Style Helper</span>
              </Link>
            </div>
          </div>

          {/* Carousel Dots */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
            {HERO_SLIDES.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setHeroIndex(idx)}
                aria-label={`Slide ${idx + 1}`}
                className={`h-2 rounded-full transition-all ${
                  heroIndex === idx ? "w-6 bg-amber-400" : "w-2 bg-zinc-500/70 hover:bg-zinc-300"
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 2. 4-ITEM TRUST / FEATURE STRIP */}
      <section className="border-y border-amber-500/20 bg-[#09090e] py-6">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-400">
                <Truck className="h-5 w-5" />
              </div>
              <div>
                <p className="font-cinzel text-xs font-bold uppercase tracking-wider text-white">
                  Island Wide Delivery
                </p>
                <p className="text-[11px] text-zinc-400">Delivered to your doorstep</p>
              </div>
            </div>

            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-400">
                <Gem className="h-5 w-5" />
              </div>
              <div>
                <p className="font-cinzel text-xs font-bold uppercase tracking-wider text-white">
                  Premium Quality
                </p>
                <p className="text-[11px] text-zinc-400">Finest fabrics & stitching</p>
              </div>
            </div>

            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-400">
                <Headphones className="h-5 w-5" />
              </div>
              <div>
                <p className="font-cinzel text-xs font-bold uppercase tracking-wider text-white">
                  Customer Support
                </p>
                <p className="text-[11px] text-zinc-400">Always here to help you</p>
              </div>
            </div>

            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-400">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <p className="font-cinzel text-xs font-bold uppercase tracking-wider text-white">
                  Secure Payment
                </p>
                <p className="text-[11px] text-zinc-400">Direct Bank Deposit & Atelier</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. BROWSE OUR CATEGORIES */}
      <section className="py-14 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <h2 className="font-cinzel text-2xl sm:text-3xl font-bold text-white">
            Browse Our <span className="text-amber-400">Categories</span>
          </h2>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1.5">
            Curated designs ready to be stitched by hand.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {CATEGORY_CARDS.map((cat) => {
            const count = designs.filter((d) => d.category === cat.key).length;
            const isActive = activeCategoryFilter === cat.key;
            return (
              <button
                key={cat.key}
                type="button"
                onClick={() =>
                  setActiveCategoryFilter((prev) => (prev === cat.key ? "all" : cat.key))
                }
                className={`rounded-2xl border p-5 text-center transition-all duration-300 flex flex-col items-center justify-center gap-2.5 cursor-pointer ${
                  isActive
                    ? "border-amber-400 bg-amber-500/10 shadow-gold-sm"
                    : "border-zinc-800/90 bg-[#0d0d12] hover:border-amber-400/50"
                }`}
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-400">
                  <Shirt className="h-5 w-5" />
                </div>
                <span className="font-cinzel text-xs font-bold tracking-wider text-white">
                  {cat.label}
                </span>
                <span className="text-[11px] text-zinc-400">
                  {count} {count === 1 ? "Design" : "Designs"}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 4. EXCLUSIVE NEW ARRIVALS */}
      <section className="py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex items-end justify-between mb-7 gap-4">
          <div>
            <h2 className="font-cinzel text-2xl sm:text-3xl font-bold text-white">
              Exclusive <span className="text-amber-400">New Arrivals</span>
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400 mt-1">
              Be the first to wear our latest handcrafted designs.
            </p>
          </div>
          <Link
            href="/catalogue"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300 hover:text-amber-200 transition-colors shrink-0"
          >
            <span>View All</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {newArrivals.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {newArrivals.map((item) => renderDesignCard(item, "NEW"))}
          </div>
        ) : (
          <div className="rounded-2xl border border-zinc-800/80 bg-[#0d0d12] p-10 text-center space-y-3">
            <Sparkles className="h-7 w-7 text-amber-400/70 mx-auto" />
            <h3 className="font-cinzel text-base font-bold text-white">
              New Arrivals Coming Soon
            </h3>
            <p className="text-xs text-zinc-400 max-w-md mx-auto">
              Designs published from the Admin Portal appear here automatically. You can also place a custom dress request anytime.
            </p>
            <Link
              href="/order"
              className="btn-gold inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-bold text-black"
            >
              <span>Create Custom Order</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}
      </section>

      {/* 5. FEATURED CREATIONS */}
      <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-7 gap-4">
          <div>
            <h2 className="font-cinzel text-2xl sm:text-3xl font-bold text-white">
              Featured <span className="text-amber-400">Creations</span>
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400 mt-1">
              {activeCategoryFilter === "all"
                ? "Hand-selected popular styles ready to be tailored."
                : `Showing designs in ${activeCategoryFilter}`}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {activeCategoryFilter !== "all" && (
              <button
                type="button"
                onClick={() => setActiveCategoryFilter("all")}
                className="rounded-full border border-amber-400/40 px-3 py-1 text-[11px] text-amber-300 hover:bg-amber-400/10"
              >
                Show All
              </button>
            )}
            <Link
              href="/catalogue"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300 hover:text-amber-200 transition-colors shrink-0"
            >
              <span>View All</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {featuredCreations.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {featuredCreations.map((item) => renderDesignCard(item, "FEATURED"))}
          </div>
        ) : (
          <div className="rounded-2xl border border-zinc-800/80 bg-[#0d0d12] p-10 text-center space-y-2">
            <p className="text-xs text-zinc-400">
              No designs found in this category yet.
            </p>
          </div>
        )}
      </section>

      {/* 6. WHY CHOOSE OUR PREMIUM COLLECTION */}
      <section className="py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="rounded-3xl border border-amber-500/25 bg-gradient-to-br from-[#0e0e15] via-[#0a0a0f] to-[#121014] p-7 sm:p-12 shadow-2xl">
          <div className="grid lg:grid-cols-12 gap-10 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6 space-y-5">
              <span className="text-xs font-semibold uppercase tracking-widest text-amber-400 block">
                Premium Collection
              </span>

              <h2 className="font-cinzel text-3xl sm:text-4xl font-bold text-white leading-tight">
                Why Choose Our <br />
                <span className="text-amber-400 italic font-playfair">Premium</span> Collection
              </h2>

              <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed max-w-lg">
                At {BUSINESS_INFO.name}, we believe in creating outfits that make you feel confident, elegant, and uniquely you. Every piece in our Akuressa atelier is crafted with the finest fabrics and meticulous attention to detail.
              </p>

              <div className="space-y-4 pt-2">
                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-400">
                    <Scissors className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">Custom Tailored Fit</h4>
                    <p className="text-xs text-zinc-400">
                      Flattering fits crafted to your exact measurements.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-400">
                    <Heart className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">Finest Fabrics & Comfort</h4>
                    <p className="text-xs text-zinc-400">
                      Carefully selected silks, velvets & laces for all-day comfort.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Spotlight Card */}
            <div className="lg:col-span-6 flex justify-center">
              <div className="relative w-full max-w-sm aspect-[3/4] overflow-hidden rounded-[2.5rem] border-2 border-amber-400/40 shadow-[0_20px_50px_rgba(0,0,0,0.85)] group">
                <Image
                  src={spotlightDesign?.image || "/images/frock-evening.jpg"}
                  alt={spotlightDesign?.title || "Celoura Premium Collection"}
                  fill
                  className="object-cover object-top transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
                <div className="absolute bottom-6 left-6 right-6 text-center space-y-2">
                  <h3 className="font-cinzel text-lg font-bold text-white">
                    {spotlightDesign?.title || "Celoura Signature Gown"}
                  </h3>
                  <p className="text-sm font-semibold text-amber-300">
                    {spotlightDesign
                      ? spotlightDesign.priceFormatted || `LKR ${Number(spotlightDesign.price || 0).toLocaleString()}`
                      : "Custom Tailored to Order"}
                  </p>
                  <Link
                    href={spotlightDesign ? `/product/${encodeURIComponent(spotlightDesign.id)}` : "/order"}
                    className="btn-gold inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-extrabold uppercase tracking-wider text-black shadow-gold-md"
                  >
                    <span>ORDER NOW</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. BEHIND THE BRAND: CRAFTED WITH PASSION */}
      <section className="py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="rounded-3xl border border-amber-500/30 bg-gradient-to-br from-[#161210] via-[#0d0c10] to-[#141016] p-7 sm:p-12 shadow-2xl">
          <div className="grid lg:grid-cols-12 gap-10 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-6">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-amber-400 block mb-2">
                  Behind The Brand
                </span>
                <h2 className="font-cinzel text-3xl sm:text-4xl font-bold text-white">
                  Crafted with <span className="text-amber-400">Passion</span>
                </h2>
                <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed mt-3 max-w-xl">
                  Every stitch, every cut, and every detail is guided by a passion for perfection. At {BUSINESS_INFO.name} in Akuressa, we believe in bringing your dream outfits to life with a personal touch.
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-2xl border border-zinc-800 bg-black/50 p-4 text-center space-y-2">
                  <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-full bg-amber-500/15 text-amber-400">
                    <Sparkles className="h-4 w-4" />
                  </div>
                  <h4 className="text-xs font-bold text-white">Passionate Craftsmanship</h4>
                  <p className="text-[10px] text-zinc-400 leading-relaxed">
                    Thoughtfully designed and handcrafted with love and precision.
                  </p>
                </div>

                <div className="rounded-2xl border border-zinc-800 bg-black/50 p-4 text-center space-y-2">
                  <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-full bg-amber-500/15 text-amber-400">
                    <Layers className="h-4 w-4" />
                  </div>
                  <h4 className="text-xs font-bold text-white">Premium Fabrics</h4>
                  <p className="text-[10px] text-zinc-400 leading-relaxed">
                    Carefully selected fabrics for comfort, quality, and elegance.
                  </p>
                </div>

                <div className="rounded-2xl border border-zinc-800 bg-black/50 p-4 text-center space-y-2">
                  <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-full bg-amber-500/15 text-amber-400">
                    <Scissors className="h-4 w-4" />
                  </div>
                  <h4 className="text-xs font-bold text-white">Tailored to You</h4>
                  <p className="text-[10px] text-zinc-400 leading-relaxed">
                    Custom fits and personal styling to make you look your best.
                  </p>
                </div>

                <div className="rounded-2xl border border-zinc-800 bg-black/50 p-4 text-center space-y-2">
                  <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-full bg-amber-500/15 text-amber-400">
                    <Heart className="h-4 w-4" />
                  </div>
                  <h4 className="text-xs font-bold text-white">Made for You</h4>
                  <p className="text-[10px] text-zinc-400 leading-relaxed">
                    Outfits that reflect your unique style, made with care.
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-amber-500/25 bg-black/50 px-5 py-3 text-center">
                <p className="font-playfair italic text-xs sm:text-sm text-amber-200">
                  “Every detail is a promise of quality, every outfit is a reflection of you.”
                </p>
              </div>
            </div>

            {/* Right Image */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="relative w-full max-w-sm aspect-[4/5] overflow-hidden rounded-[2.5rem] border-2 border-amber-400/40 shadow-2xl">
                <Image
                  src="/images/custom-measuring.jpg"
                  alt="Celoura Atelier Craftsmanship"
                  fill
                  className="object-cover object-center"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. MOST VIEWED */}
      <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <h2 className="font-cinzel text-2xl sm:text-3xl font-bold text-white">
            Most <span className="text-amber-400">Viewed</span>
          </h2>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1">
            Our customers&apos; favorite picks.
          </p>
        </div>

        {mostViewed.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {mostViewed.map((item) => renderDesignCard(item, null))}
          </div>
        ) : (
          <div className="rounded-2xl border border-zinc-800/80 bg-[#0d0d12] p-8 text-center">
            <p className="text-xs text-zinc-400">
              Customer favorites will appear here once designs are added.
            </p>
          </div>
        )}
      </section>

      {/* QUICK VIEW MODAL */}
      {selectedDesignModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-amber-500/40 bg-[#0d0d14] p-6 shadow-2xl">
            <button
              onClick={() => setSelectedDesignModal(null)}
              className="absolute top-4 right-4 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-zinc-900/80 text-zinc-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="grid gap-6 sm:grid-cols-2 items-center">
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl border border-amber-500/20">
                <Image
                  src={selectedDesignModal.image}
                  alt={selectedDesignModal.title}
                  fill
                  className="object-cover object-top"
                />
              </div>

              <div className="space-y-4 text-left">
                <div>
                  {(() => {
                    const modalRatingData = designRatings[selectedDesignModal.id] || {
                      rating: selectedDesignModal.rating || 5.0,
                      count: selectedDesignModal.ratingCount || 1,
                    };
                    const modalRating = modalRatingData.rating || 5.0;
                    const modalUserRated = modalRatingData.userRated;

                    return (
                      <>
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] uppercase tracking-widest text-amber-400 font-semibold">
                            {selectedDesignModal.category}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/30 bg-amber-400/10 px-2.5 py-0.5 text-[10px] font-semibold text-amber-300">
                            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                            <span>{modalRating.toFixed(1)} • Customer Rating</span>
                          </span>
                        </div>
                        <h3 className="font-cinzel text-xl font-bold text-white mt-1">
                          {selectedDesignModal.title}
                        </h3>

                        {/* Direct Rating in Modal */}
                        <div className="flex items-center gap-2 mt-2 p-2 rounded-xl bg-zinc-950/80 border border-zinc-800">
                          <div className="flex items-center">
                            {[1, 2, 3, 4, 5].map((star) => {
                              const isFilled =
                                hoverRating[selectedDesignModal.id] !== undefined
                                  ? star <= hoverRating[selectedDesignModal.id]
                                  : star <= Math.round(modalRating);
                              return (
                                <button
                                  key={star}
                                  type="button"
                                  onClick={() => handleRateDesign(selectedDesignModal, star)}
                                  onMouseEnter={() =>
                                    setHoverRating((prev) => ({
                                      ...prev,
                                      [selectedDesignModal.id]: star,
                                    }))
                                  }
                                  onMouseLeave={() =>
                                    setHoverRating((prev) => ({
                                      ...prev,
                                      [selectedDesignModal.id]: undefined,
                                    }))
                                  }
                                  className="p-1 transition-transform hover:scale-125 focus:outline-none cursor-pointer"
                                  title={`Rate ${star} Stars`}
                                >
                                  <Star
                                    className={`h-4 w-4 transition-colors ${
                                      isFilled
                                        ? "fill-amber-400 text-amber-400"
                                        : "text-zinc-600 hover:text-amber-300"
                                    }`}
                                  />
                                </button>
                              );
                            })}
                          </div>
                          <span className="text-xs font-bold text-amber-300 font-mono">
                            {modalRating.toFixed(1)} / 5.0
                          </span>
                          {justRatedId === selectedDesignModal.id ? (
                            <span className="text-[11px] font-bold text-emerald-400 animate-pulse">
                              ✓ Rated {modalUserRated}★!
                            </span>
                          ) : modalUserRated ? (
                            <span className="text-[11px] text-amber-300/90 font-medium">
                              • Your rating: {modalUserRated}★
                            </span>
                          ) : (
                            <span className="text-[11px] text-zinc-400">
                              • Click stars to rate
                            </span>
                          )}
                        </div>

                        <p className="font-sans text-lg font-bold text-amber-300 mt-2">
                          {selectedDesignModal.priceFormatted ||
                            `LKR ${Number(selectedDesignModal.price || 0).toLocaleString()}`}
                        </p>
                      </>
                    );
                  })()}
                </div>

                <p className="text-xs text-zinc-400 leading-relaxed">
                  {selectedDesignModal.description}
                </p>

                <div className="rounded-lg border border-zinc-800 bg-zinc-950/60 p-3 text-xs space-y-1">
                  <div className="flex justify-between text-zinc-400">
                    <span>Fabric:</span>
                    <strong className="text-zinc-200">{selectedDesignModal.fabric}</strong>
                  </div>
                  <div className="flex justify-between text-zinc-400">
                    <span>Embroidery:</span>
                    <strong className="text-zinc-200 text-right max-w-[180px] truncate">
                      {selectedDesignModal.embroidery}
                    </strong>
                  </div>
                  <div className="flex justify-between text-zinc-400">
                    <span>Tailoring:</span>
                    <strong className="text-amber-300">Custom Fitted to Order</strong>
                  </div>
                </div>

                <div className="space-y-2 pt-2">
                  <Link
                    href={`/order?design=${selectedDesignModal.id}`}
                    className="btn-gold flex w-full items-center justify-center gap-2 rounded-xl py-3 text-xs font-bold uppercase tracking-wider text-black shadow-gold-sm"
                  >
                    <span>
                      Customize This {selectedDesignModal.category.replace(/s$/, "")}
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>

                  <a
                    href={`${BUSINESS_INFO.whatsappUrl}&text=Hello%20Celoura,%20I'm%20interested%20in%20customizing%20${encodeURIComponent(
                      selectedDesignModal.title
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-gold-outline flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold text-amber-300"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Inquire via WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
