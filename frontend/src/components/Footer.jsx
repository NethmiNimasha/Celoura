"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { MapPin, Phone, Mail, ArrowUp } from "lucide-react";
import { BUSINESS_INFO } from "../lib/celouraData";

export default function Footer() {
  const scrollToTop = () => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <footer className="relative mt-16 border-t border-amber-500/20 bg-[#07070a] text-zinc-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Column 1: Brand Logo & Tagline */}
          <div className="space-y-4">
            <Link href="/" className="inline-flex items-center gap-3 group">
              <div className="relative flex h-12 w-12 items-center justify-center rounded-full border border-amber-400/50 bg-black/90 p-0.5 shadow-gold-sm overflow-hidden shrink-0">
                <Image
                  src="/logo.png"
                  alt="Celoura Fashion Logo"
                  width={48}
                  height={48}
                  className="h-full w-full object-cover rounded-full"
                />
              </div>
              <div>
                <span className="font-cinzel text-xl font-bold tracking-[0.15em] text-white group-hover:text-amber-200 transition-colors">
                  Celoura
                </span>
                <p className="font-cinzel text-[8.5px] uppercase tracking-[0.3em] text-amber-400">
                  Custom Dresses · Your Style
                </p>
              </div>
            </Link>
            <p className="text-xs leading-relaxed text-zinc-400 max-w-xs">
              Hand-crafted elegance for your unique style. Bespoke frocks, skirts, saree blouses &amp; bridal lehengas tailored with Sri Lanka&apos;s finest craftsmanship.
            </p>
          </div>

          {/* Column 2: EXPLORE */}
          <div className="space-y-3">
            <h4 className="font-cinzel text-xs font-bold uppercase tracking-widest text-white border-l-2 border-amber-400 pl-2.5">
              Explore
            </h4>
            <ul className="space-y-2.5 text-xs text-zinc-400">
              <li>
                <Link href="/catalogue" className="hover:text-amber-300 transition-colors">
                  All Collections
                </Link>
              </li>
              <li>
                <Link href="/order" className="hover:text-amber-300 transition-colors">
                  Custom Order
                </Link>
              </li>
              <li>
                <Link href="/track" className="hover:text-amber-300 transition-colors">
                  Order Tracking
                </Link>
              </li>
              <li>
                <Link href="/recommendations" className="hover:text-amber-300 transition-colors">
                  AI Style Helper
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-amber-300 transition-colors">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: SUPPORT & DELIVERY */}
          <div className="space-y-3">
            <h4 className="font-cinzel text-xs font-bold uppercase tracking-widest text-white border-l-2 border-amber-400 pl-2.5">
              Support &amp; Delivery
            </h4>
            <ul className="space-y-2.5 text-xs text-zinc-400">
              <li>
                <Link href="/order" className="hover:text-amber-300 transition-colors">
                  Direct Bank Deposit Integration
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-amber-300 transition-colors">
                  Island Wide Delivery
                </Link>
              </li>
              <li>
                <Link href="/order" className="hover:text-amber-300 transition-colors">
                  Custom Measurements Guide
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-amber-300 transition-colors">
                  Admin Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: CONTACT & LOCATION */}
          <div className="space-y-3">
            <h4 className="font-cinzel text-xs font-bold uppercase tracking-widest text-white border-l-2 border-amber-400 pl-2.5">
              Contact &amp; Location
            </h4>
            <div className="space-y-2.5 text-xs text-zinc-400">
              <div className="flex items-center gap-2.5">
                <Phone className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                <a href={`tel:${BUSINESS_INFO.phone}`} className="hover:text-amber-300 transition-colors">
                  {BUSINESS_INFO.phone}
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                <a href={`mailto:${BUSINESS_INFO.email}`} className="hover:text-amber-300 transition-colors">
                  {BUSINESS_INFO.email}
                </a>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin className="h-3.5 w-3.5 text-amber-400 shrink-0 mt-0.5" />
                <span>{BUSINESS_INFO.address}</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 pt-2">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-400 text-black hover:bg-amber-300 transition-colors"
                aria-label="Facebook"
              >
                <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-zinc-700 bg-zinc-900 text-amber-300 hover:border-amber-400 transition-colors"
                aria-label="Instagram"
              >
                <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                </svg>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="mt-12 border-t border-zinc-800/80 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <p className="text-center sm:text-left">
            © 2026 {BUSINESS_INFO.name}. All Rights Reserved. |{" "}
            <span className="text-amber-300">{BUSINESS_INFO.tagline}</span>
          </p>

          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Scroll to top"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-400 text-black shadow-gold-sm hover:bg-amber-300 transition-colors"
          >
            <ArrowUp className="h-4 w-4" />
          </button>
        </div>
      </div>
    </footer>
  );
}
