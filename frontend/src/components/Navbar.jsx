"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { 
  Phone, 
  MapPin, 
  Clock, 
  ShieldCheck, 
  Crown,
  User,
  Sparkles,
  ShoppingBag,
  Trash2,
  X,
  ArrowRight
} from "lucide-react";
import { BUSINESS_INFO } from "../lib/celouraData";
import { getStoredUser } from "../lib/api";

export default function Navbar() {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [cartItems, setCartItems] = useState([]);
  const [showCartDrawer, setShowCartDrawer] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener("scroll", handleScroll);

    const updateAuth = () => {
      setCurrentUser(getStoredUser());
    };
    const updateCart = () => {
      try {
        const raw = localStorage.getItem("celoura_cart");
        setCartItems(raw ? JSON.parse(raw) : []);
      } catch {
        setCartItems([]);
      }
    };

    updateAuth();
    updateCart();
    window.addEventListener("storage", updateAuth);
    window.addEventListener("storage", updateCart);
    window.addEventListener("celoura_cart_updated", updateCart);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("storage", updateAuth);
      window.removeEventListener("storage", updateCart);
      window.removeEventListener("celoura_cart_updated", updateCart);
    };
  }, [pathname]);

  const totalCartCount = cartItems.reduce((sum, item) => sum + (item.quantity || 1), 0);
  const totalCartAmount = cartItems.reduce(
    (sum, item) => sum + Number(item.price || 0) * (item.quantity || 1),
    0
  );

  const handleRemoveCartItem = (id, size) => {
    const updated = cartItems.filter((item) => !(item.id === id && item.size === size));
    setCartItems(updated);
    localStorage.setItem("celoura_cart", JSON.stringify(updated));
    window.dispatchEvent(new Event("celoura_cart_updated"));
  };

  return (
    <header className="sticky top-0 z-50 w-full transition-all duration-300">
      {/* Top Luxury Announcement Bar */}
      <div className="hidden sm:block border-b border-amber-500/15 bg-black/95 px-4 py-1.5 text-xs text-amber-200/80">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center gap-6">
            <span className="flex items-center gap-1.5 text-amber-300">
              <Crown className="h-3.5 w-3.5 text-amber-400" />
              <span>Celoura Bespoke Haute Couture</span>
            </span>
            <span className="flex items-center gap-1.5">
              <MapPin className="h-3 w-3 text-amber-400/70" />
              <span>Akuressa, Sri Lanka</span>
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="h-3 w-3 text-amber-400/70" />
              <span>Mon-Sun: {BUSINESS_INFO.openingHours}</span>
            </span>
          </div>

          <div className="flex items-center gap-4">
            <a 
              href={`tel:${BUSINESS_INFO.phone}`} 
              className="flex items-center gap-1.5 text-amber-300 hover:text-white transition-colors"
            >
              <Phone className="h-3 w-3" />
              <span>{BUSINESS_INFO.displayPhone}</span>
            </a>
            <span className="text-zinc-600">|</span>
            <Link 
              href="/admin" 
              className="flex items-center gap-1 text-zinc-400 hover:text-amber-300 transition-colors"
            >
              <ShieldCheck className="h-3 w-3 text-amber-500/80" />
              <span>Admin Portal</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <nav 
        className={`w-full border-b transition-all duration-300 ${
          isScrolled 
            ? "border-amber-500/30 bg-[#07070a]/95 backdrop-blur-md shadow-[0_10px_30px_rgba(0,0,0,0.8)] py-3" 
            : "border-amber-500/20 bg-[#08080c]/90 backdrop-blur-sm py-4"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Brand Logo */}
          <Link href="/" className="group flex items-center gap-3">
            <div className="relative flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full border border-amber-400/50 bg-black/90 p-0.5 shadow-gold-sm transition-all duration-300 group-hover:scale-105 group-hover:border-amber-300 group-hover:shadow-gold-md overflow-hidden shrink-0">
              <Image
                src="/logo.png"
                alt="Celoura Fashion Logo"
                width={48}
                height={48}
                className="h-full w-full object-cover rounded-full"
                priority
              />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-cinzel text-xl sm:text-2xl font-bold tracking-[0.15em] text-white group-hover:text-amber-200 transition-colors">
                  Celoura
                </span>
              </div>
              <p className="font-cinzel text-[8.5px] uppercase tracking-[0.3em] text-amber-300/80">
                Custom Dresses · Your Style
              </p>
            </div>
          </Link>

          {/* Navigation Items: Home and (Order if signed in / Signup if not) */}
          <div className="flex items-center gap-5 sm:gap-8">
            <Link
              href="/"
              className={`relative text-xs sm:text-sm font-medium tracking-wide transition-all hover:text-amber-300 ${
                pathname === "/" ? "text-amber-300 font-bold" : "text-zinc-300"
              }`}
            >
              Home
              {pathname === "/" && (
                <span className="absolute -bottom-1 sm:-bottom-1.5 left-0 right-0 h-0.5 bg-gradient-to-r from-amber-400 via-amber-200 to-amber-500 shadow-gold-sm" />
              )}
            </Link>

            <Link
              href="/catalogue"
              className={`relative text-xs sm:text-sm font-medium tracking-wide transition-all hover:text-amber-300 ${
                pathname === "/catalogue" || pathname?.startsWith("/product")
                  ? "text-amber-300 font-bold"
                  : "text-zinc-300"
              }`}
            >
              Our Collection
              {(pathname === "/catalogue" || pathname?.startsWith("/product")) && (
                <span className="absolute -bottom-1 sm:-bottom-1.5 left-0 right-0 h-0.5 bg-gradient-to-r from-amber-400 via-amber-200 to-amber-500 shadow-gold-sm" />
              )}
            </Link>

            <Link
              href="/recommendations"
              className={`relative flex items-center gap-1.5 text-xs sm:text-sm font-medium tracking-wide transition-all hover:text-amber-300 ${
                pathname === "/recommendations" || pathname === "/stylist" ? "text-amber-300 font-bold" : "text-zinc-300"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-400 animate-pulse" />
              <span>AI Stylist</span>
              {(pathname === "/recommendations" || pathname === "/stylist") && (
                <span className="absolute -bottom-1 sm:-bottom-1.5 left-0 right-0 h-0.5 bg-gradient-to-r from-amber-400 via-amber-200 to-amber-500 shadow-gold-sm" />
              )}
            </Link>

            {currentUser ? (
              <div className="flex items-center gap-3">
                <Link
                  href="/order"
                  className={`rounded-full px-4 sm:px-6 py-1.5 sm:py-2 text-xs font-bold uppercase tracking-wider transition-all duration-300 ${
                    pathname === "/order"
                      ? "bg-amber-400 text-black shadow-gold-md ring-2 ring-amber-300"
                      : "btn-gold text-black shadow-gold-sm hover:scale-105"
                  }`}
                >
                  Order
                </Link>

                {currentUser.role === "ROLE_ADMIN" || currentUser.email?.toLowerCase().includes("admin") ? (
                  <Link
                    href="/profile"
                    className={`flex items-center gap-1.5 rounded-full px-3.5 sm:px-4 py-1.5 sm:py-2 text-xs font-bold transition-all duration-300 ${
                      pathname === "/profile" || pathname === "/admin"
                        ? "border border-amber-400 bg-amber-400 text-black shadow-gold-sm ring-1 ring-amber-300/50"
                        : "border border-amber-500/40 bg-zinc-900/90 text-amber-300 hover:text-white hover:border-amber-400/80 shadow-gold-sm"
                    }`}
                  >
                    <ShieldCheck className="h-3.5 w-3.5 text-amber-400" />
                    <span>Admin Portal</span>
                  </Link>
                ) : (
                  <Link
                    href="/profile"
                    className={`flex items-center gap-1.5 rounded-full px-3 sm:px-4 py-1.5 sm:py-2 text-xs font-bold transition-all duration-300 ${
                      pathname === "/profile"
                        ? "border border-amber-400 bg-amber-400/20 text-amber-300 shadow-gold-sm ring-1 ring-amber-300/50"
                        : "border border-amber-500/30 bg-zinc-900/80 text-zinc-300 hover:text-white hover:border-amber-400/60"
                    }`}
                  >
                    <User className="h-3.5 w-3.5 text-amber-400" />
                    <span className="hidden sm:inline">{currentUser.name ? currentUser.name.split(" ")[0] : "Profile"}</span>
                    <span className="sm:hidden">Profile</span>
                  </Link>
                )}
              </div>
            ) : (
              <Link
                href="/signup"
                className={`rounded-full px-4 sm:px-6 py-1.5 sm:py-2 text-xs font-bold uppercase tracking-wider transition-all duration-300 ${
                  pathname === "/signup"
                    ? "bg-amber-400 text-black shadow-gold-md ring-2 ring-amber-300"
                    : "btn-gold text-black shadow-gold-sm hover:scale-105"
                }`}
              >
                Signup
              </Link>
            )}

            {/* Cart Button */}
            <button
              type="button"
              onClick={() => setShowCartDrawer(true)}
              aria-label="Open shopping cart"
              className="relative flex h-9 w-9 items-center justify-center rounded-full border border-amber-500/40 bg-zinc-900/90 text-amber-300 hover:border-amber-400 transition-colors"
            >
              <ShoppingBag className="h-4 w-4" />
              {totalCartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-amber-400 px-1 text-[10px] font-extrabold text-black">
                  {totalCartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </nav>

      {/* Slide-over Cart Drawer */}
      {showCartDrawer && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[#0b0b10] border-l border-amber-500/30 h-full flex flex-col justify-between p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
              <h3 className="font-cinzel text-lg font-bold text-white flex items-center gap-2">
                <ShoppingBag className="h-4 w-4 text-amber-400" />
                <span>Your Cart ({totalCartCount})</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowCartDrawer(false)}
                className="text-zinc-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-4 space-y-3">
              {cartItems.length === 0 ? (
                <p className="text-xs text-zinc-400 text-center py-12">
                  Your cart is empty.
                </p>
              ) : (
                cartItems.map((item) => (
                  <div
                    key={`${item.id}-${item.size}`}
                    className="flex items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-950 p-3"
                  >
                    <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-lg bg-zinc-900">
                      <Image
                        src={item.image}
                        alt={item.title}
                        fill
                        className="object-cover object-top"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-cinzel text-xs font-bold text-white truncate">
                        {item.title}
                      </h4>
                      <p className="text-[11px] text-zinc-400">
                        Size: {item.size} · Qty: {item.quantity}
                      </p>
                      <p className="text-xs font-bold text-amber-300 mt-0.5">
                        LKR {(Number(item.price || 0) * (item.quantity || 1)).toLocaleString()}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveCartItem(item.id, item.size)}
                      className="p-1.5 text-zinc-500 hover:text-red-400"
                      aria-label="Remove item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))
              )}
            </div>

            {cartItems.length > 0 && (
              <div className="border-t border-zinc-800 pt-4 space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-zinc-400">Subtotal</span>
                  <strong className="font-cinzel text-amber-300">
                    LKR {totalCartAmount.toLocaleString()}.00
                  </strong>
                </div>
                <Link
                  href="/checkout?fromCart=1"
                  onClick={() => setShowCartDrawer(false)}
                  className="btn-gold w-full flex items-center justify-center gap-2 rounded-xl py-3 text-xs font-extrabold uppercase tracking-wider text-black"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}