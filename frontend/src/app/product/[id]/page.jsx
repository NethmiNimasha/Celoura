"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import {
  Gem,
  Layers,
  Award,
  Ruler,
  Minus,
  Plus,
  Zap,
  ShoppingCart,
  CheckCircle2,
  Star,
  ChevronRight,
  X,
  Loader2,
  ArrowLeft,
  Check,
} from "lucide-react";
import {
  BUSINESS_INFO,
  getSavedDesigns,
  saveDesigns,
  getSavedDesignRatings,
  saveDesignRating,
  STOCK_SIZES,
  parseSizeStock,
  getTotalStock,
} from "../../../lib/celouraData";
import { getAllDesignsApi, createReviewApi } from "../../../lib/api";

const FITTING_SIZES = STOCK_SIZES;

const SIZE_CHART = [
  { size: "XS", bust: '32"', waist: '24"', hip: '34"' },
  { size: "S", bust: '34"', waist: '26"', hip: '36"' },
  { size: "M", bust: '36"', waist: '28"', hip: '38"' },
  { size: "L", bust: '38"', waist: '30"', hip: '40"' },
  { size: "XL", bust: '40"', waist: '33"', hip: '43"' },
  { size: "XXL", bust: '42"', waist: '36"', hip: '46"' },
  { size: "XXXL", bust: '44"', waist: '38"', hip: '48"' },
];

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const productId = params?.id ? decodeURIComponent(String(params.id)) : "";

  const [design, setDesign] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedSize, setSelectedSize] = useState("M");
  const [quantity, setQuantity] = useState(1);
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [designRatings, setDesignRatings] = useState({});
  const [hoverStar, setHoverStar] = useState(undefined);
  const [justRated, setJustRated] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);
  const [activeImage, setActiveImage] = useState(null);

  useEffect(() => {
    const cachedRatings = getSavedDesignRatings();
    if (cachedRatings && Object.keys(cachedRatings).length > 0) {
      setDesignRatings(cachedRatings);
    }

    const cached = getSavedDesigns();
    const localMatch = cached.find(
      (d) => String(d.id).toLowerCase() === productId.toLowerCase()
    );
    if (localMatch) {
      setDesign(localMatch);
      setLoading(false);
    }

    getAllDesignsApi()
      .then((remoteDesigns) => {
        if (Array.isArray(remoteDesigns)) {
          saveDesigns(remoteDesigns);
          const match = remoteDesigns.find(
            (d) => String(d.id).toLowerCase() === productId.toLowerCase()
          );
          if (match) setDesign(match);
        }
      })
      .catch((err) => {
        console.warn("Could not load backend design details:", err);
      })
      .finally(() => setLoading(false));
  }, [productId]);

  const handleRate = async (ratingValue) => {
    if (!design) return;
    const updated = saveDesignRating(design.id, ratingValue);
    setDesignRatings((prev) => ({ ...prev, [design.id]: updated }));
    setJustRated(true);
    setTimeout(() => setJustRated(false), 2500);

    try {
      await createReviewApi({
        designId: design.id,
        designTitle: design.title,
        garmentCategory: design.category,
        rating: ratingValue,
        reviewTitle: `Patron Rating for ${design.title}`,
        comment: `Direct rating of ${ratingValue} stars given on product page.`,
        customerName: "Atelier Patron",
        verifiedPurchase: true,
      });
    } catch (err) {
      console.warn("Backend rating save warning:", err);
    }
  };

  if (loading && !design) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-8 space-y-3">
        <Loader2 className="h-8 w-8 text-amber-400 animate-spin" />
        <p className="font-cinzel text-xs uppercase tracking-widest text-amber-300">
          Loading Design Details...
        </p>
      </div>
    );
  }

  if (!design) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center space-y-4">
        <h1 className="font-cinzel text-2xl font-bold text-white">Design Not Found</h1>
        <p className="text-xs text-zinc-400">
          We could not find the requested design in our collection.
        </p>
        <Link
          href="/catalogue"
          className="btn-gold inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-bold text-black"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Collection</span>
        </Link>
      </div>
    );
  }

  const ratingData = designRatings[design.id] || {
    rating: design.rating || 5.0,
    count: design.ratingCount || 1,
  };
  const currentRating = ratingData.rating || 5.0;
  const unitPrice = Number(design.price || 0);
  const totalPrice = unitPrice * quantity;
  const hasSizeStock = Boolean(design.sizeStock);
  const sizeStockMap = parseSizeStock(design.sizeStock);
  const selectedSizeStock = sizeStockMap[selectedSize] ?? 0;
  const isOutOfStockForSize = hasSizeStock && selectedSizeStock <= 0;
  const totalStock = getTotalStock(design.sizeStock);

  const handleAddToCart = () => {
    if (!design || typeof window === "undefined") return;
    try {
      const raw = localStorage.getItem("celoura_cart");
      const cart = raw ? JSON.parse(raw) : [];
      const existingIdx = cart.findIndex(
        (item) => item.id === design.id && item.size === selectedSize
      );
      if (existingIdx >= 0) {
        cart[existingIdx].quantity += quantity;
      } else {
        cart.push({
          id: design.id,
          title: design.title,
          image: design.image,
          category: design.category,
          size: selectedSize,
          quantity,
          price: unitPrice,
        });
      }
      localStorage.setItem("celoura_cart", JSON.stringify(cart));
      window.dispatchEvent(new Event("celoura_cart_updated"));
      setAddedToCart(true);
      setTimeout(() => setAddedToCart(false), 2000);
    } catch (err) {
      console.error("Failed to add to cart:", err);
    }
  };

  const handleBuyNow = () => {
    router.push(
      `/checkout?design=${encodeURIComponent(design.id)}&size=${encodeURIComponent(
        selectedSize
      )}&qty=${quantity}`
    );
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-zinc-400 mb-6 flex-wrap">
        <Link href="/" className="hover:text-amber-300 transition-colors">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-zinc-600" />
        <Link href="/catalogue" className="hover:text-amber-300 transition-colors">
          Shop
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-zinc-600" />
        <span className="text-zinc-200 font-medium truncate">{design.title}</span>
      </nav>

      {/* Main Two-Column Product Card */}
      <div className="grid gap-8 lg:grid-cols-12 items-start">
        {/* Left Column: Image & Trust Badges */}
        <div className="lg:col-span-5 rounded-3xl border border-zinc-800 bg-[#0d0d12] p-5 space-y-5 shadow-2xl">
          <div className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl border border-amber-500/20 bg-zinc-950">
            <Image
              src={activeImage || design.image}
              alt={design.title}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 480px"
              className="object-cover object-top"
            />
          </div>

          {[design.image, design.image2, design.image3].filter(Boolean).length > 1 && (
            <div className="grid grid-cols-3 gap-2.5">
              {[design.image, design.image2, design.image3]
                .filter(Boolean)
                .map((imgSrc, idx) => {
                  const isCurrent = (activeImage || design.image) === imgSrc;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveImage(imgSrc)}
                      className={`relative aspect-[3/4] overflow-hidden rounded-xl border-2 transition-all ${
                        isCurrent
                          ? "border-amber-400 shadow-gold-sm"
                          : "border-zinc-800 opacity-70 hover:opacity-100"
                      }`}
                    >
                      <Image
                        src={imgSrc}
                        alt={`${design.title} view ${idx + 1}`}
                        fill
                        className="object-cover object-top"
                      />
                    </button>
                  );
                })}
            </div>
          )}

          <div className="grid grid-cols-3 gap-2 pt-1 text-center">
            <div className="flex flex-col items-center gap-1.5 px-2 py-2">
              <Gem className="h-5 w-5 text-amber-400" />
              <span className="text-[11px] text-zinc-300 font-medium">Premium Quality</span>
            </div>
            <div className="flex flex-col items-center gap-1.5 px-2 py-2">
              <Layers className="h-5 w-5 text-amber-400" />
              <span className="text-[11px] text-zinc-300 font-medium">Best Fabrics</span>
            </div>
            <div className="flex flex-col items-center gap-1.5 px-2 py-2">
              <Award className="h-5 w-5 text-amber-400" />
              <span className="text-[11px] text-zinc-300 font-medium">Guaranteed</span>
            </div>
          </div>
        </div>

        {/* Right Column: Details, Size Selector & Actions */}
        <div className="lg:col-span-7 rounded-3xl border border-zinc-800 bg-[#0d0d12] p-6 sm:p-8 space-y-6 shadow-2xl">
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-amber-400 block">
              {design.category}
            </span>
            <h1 className="font-cinzel text-2xl sm:text-4xl font-extrabold text-white leading-tight">
              {design.title}
            </h1>

            {/* Rating Row */}
            <div className="flex items-center gap-2 pt-1">
              <div className="flex items-center">
                {[1, 2, 3, 4, 5].map((star) => {
                  const filled =
                    hoverStar !== undefined
                      ? star <= hoverStar
                      : star <= Math.round(currentRating);
                  return (
                    <button
                      key={star}
                      type="button"
                      onClick={() => handleRate(star)}
                      onMouseEnter={() => setHoverStar(star)}
                      onMouseLeave={() => setHoverStar(undefined)}
                      className="p-0.5 hover:scale-125 transition-transform"
                      title={`Rate ${star} stars`}
                    >
                      <Star
                        className={`h-4 w-4 ${
                          filled ? "fill-amber-400 text-amber-400" : "text-zinc-600"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
              <span className="text-xs font-bold text-amber-300">
                {currentRating.toFixed(1)} / 5.0
              </span>
              {justRated && (
                <span className="text-xs font-semibold text-emerald-400">Thank you for rating!</span>
              )}
            </div>
          </div>

          {/* Price Box */}
          <div className="rounded-2xl border border-zinc-800 bg-[#14141b] p-4 sm:p-5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 block mb-1">
              Price for Selected Size:
            </span>
            <div className="font-sans text-2xl sm:text-3xl font-extrabold text-white">
              {unitPrice > 0
                ? `LKR ${totalPrice.toLocaleString()}.00`
                : design.priceFormatted || "Custom Quote"}
            </div>
          </div>

          {/* Description */}
          <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
            {design.description ||
              `Handcrafted ${design.category?.toLowerCase() || "garment"} tailored to your measurements in our Akuressa atelier using premium ${design.fabric || "luxury"} fabric.`}
          </p>

          {/* Fabric & Tailoring Specs */}
          {(design.fabric || design.embroidery || design.silhouette) && (
            <div className="grid sm:grid-cols-2 gap-2.5 text-xs rounded-2xl border border-zinc-800/80 bg-zinc-950/60 p-4">
              {design.fabric && (
                <div>
                  <span className="text-zinc-500">Fabric: </span>
                  <strong className="text-zinc-200">{design.fabric}</strong>
                </div>
              )}
              {design.silhouette && (
                <div>
                  <span className="text-zinc-500">Silhouette: </span>
                  <strong className="text-zinc-200">{design.silhouette}</strong>
                </div>
              )}
              {design.embroidery && (
                <div className="sm:col-span-2">
                  <span className="text-zinc-500">Detailing: </span>
                  <strong className="text-zinc-200">{design.embroidery}</strong>
                </div>
              )}
            </div>
          )}

          {/* 1. Select Fitting Size */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-white">
                1. Select Fitting Size:
              </span>
              <button
                type="button"
                onClick={() => setShowSizeGuide(true)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400 hover:text-amber-300 transition-colors"
              >
                <Ruler className="h-3.5 w-3.5" />
                <span>Size Guide</span>
              </button>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
              {FITTING_SIZES.map((sz) => {
                const szStock = sizeStockMap[sz] ?? 0;
                const szOut = hasSizeStock && szStock <= 0;
                return (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => {
                      setSelectedSize(sz);
                      if (hasSizeStock && szStock > 0 && quantity > szStock) {
                        setQuantity(szStock);
                      }
                    }}
                    className={`rounded-xl border py-2.5 px-3 text-xs font-bold transition-all flex flex-col items-center justify-center gap-0.5 ${
                      selectedSize === sz
                        ? "border-amber-400 bg-amber-400 text-black shadow-gold-sm"
                        : szOut
                        ? "border-zinc-800/80 bg-zinc-950/60 text-zinc-500"
                        : "border-zinc-800 bg-zinc-950 text-zinc-200 hover:border-amber-400/50"
                    }`}
                  >
                    <span>{sz}</span>
                    {hasSizeStock && (
                      <span
                        className={`text-[10px] font-semibold ${
                          selectedSize === sz
                            ? "text-black/80"
                            : szStock > 0
                            ? "text-emerald-400"
                            : "text-red-400"
                        }`}
                      >
                        {szStock > 0 ? `${szStock} left` : "Out"}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity + Add to Cart + Buy Now */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
            {/* Quantity Stepper */}
            <div className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 sm:w-32">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="p-1 text-zinc-400 hover:text-white"
                aria-label="Decrease quantity"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="text-sm font-bold text-white">{quantity}</span>
              <button
                type="button"
                onClick={() =>
                  setQuantity((q) =>
                    hasSizeStock && selectedSizeStock > 0
                      ? Math.min(selectedSizeStock, q + 1)
                      : q + 1
                  )
                }
                disabled={isOutOfStockForSize}
                className="p-1 text-zinc-400 hover:text-white disabled:opacity-40"
                aria-label="Increase quantity"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Add to Cart */}
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={isOutOfStockForSize}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl border border-amber-400 bg-zinc-950 px-5 py-3.5 text-xs font-extrabold uppercase tracking-wider text-amber-300 hover:bg-amber-400/10 transition-all shadow-gold-sm disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {addedToCart ? (
                <>
                  <Check className="h-4 w-4 text-emerald-400" />
                  <span className="text-emerald-400">Added to Cart</span>
                </>
              ) : (
                <>
                  <ShoppingCart className="h-4 w-4" />
                  <span>{isOutOfStockForSize ? "Out of Stock" : "Add to Cart"}</span>
                </>
              )}
            </button>

            {/* Buy Now */}
            <button
              type="button"
              onClick={handleBuyNow}
              disabled={isOutOfStockForSize}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 text-xs font-extrabold uppercase tracking-wider text-black hover:bg-amber-300 transition-all shadow-gold-md disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Zap className="h-4 w-4 fill-black" />
              <span>Buy Now</span>
            </button>
          </div>

          {/* Availability / Delivery Note */}
          <div className="flex items-center gap-2 text-xs text-zinc-400 pt-1">
            {hasSizeStock ? (
              selectedSizeStock > 0 ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span>
                    <strong className="text-emerald-400">{selectedSizeStock}</strong> in stock for size{" "}
                    <strong className="text-white">{selectedSize}</strong> ({totalStock} total). Orders delivered within 3-4 working days.
                  </span>
                </>
              ) : (
                <>
                  <X className="h-4 w-4 text-red-400 shrink-0" />
                  <span className="text-red-400">
                    Out of stock for size {selectedSize}. Please choose another available size.
                  </span>
                </>
              )
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>In stock. Orders delivered within 3-4 working days.</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Size Guide Modal */}
      {showSizeGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="relative w-full max-w-lg rounded-2xl border border-amber-500/40 bg-[#0d0d14] p-6 shadow-2xl space-y-4">
            <button
              type="button"
              onClick={() => setShowSizeGuide(false)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
            <h3 className="font-cinzel text-lg font-bold text-white flex items-center gap-2">
              <Ruler className="h-4 w-4 text-amber-400" />
              <span>Celoura Size Guide (Inches)</span>
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-zinc-300 border-collapse">
                <thead>
                  <tr className="border-b border-zinc-800 text-amber-300">
                    <th className="py-2">Size</th>
                    <th className="py-2">Bust</th>
                    <th className="py-2">Waist</th>
                    <th className="py-2">Hip</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/70">
                  {SIZE_CHART.map((row) => (
                    <tr key={row.size}>
                      <td className="py-2 font-bold text-white">{row.size}</td>
                      <td className="py-2">{row.bust}</td>
                      <td className="py-2">{row.waist}</td>
                      <td className="py-2">{row.hip}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-[11px] text-zinc-400">
              Need an exact custom fit? Select <strong>Custom</strong> and enter your exact measurements on the order form.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
