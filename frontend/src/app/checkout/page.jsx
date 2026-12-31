"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Truck,
  Landmark,
  Copy,
  Check,
  UploadCloud,
  FileCheck,
  Trash2,
  ArrowRight,
  ArrowLeft,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ShoppingBag,
} from "lucide-react";
import {
  getSavedDesigns,
  saveDesigns,
  addOrder,
} from "../../lib/celouraData";
import {
  getStoredUser,
  getAllDesignsApi,
  createOrderApi,
} from "../../lib/api";

const SRI_LANKAN_DISTRICTS = [
  "Ampara",
  "Anuradhapura",
  "Badulla",
  "Batticaloa",
  "Colombo",
  "Galle",
  "Gampaha",
  "Hambantota",
  "Jaffna",
  "Kalutara",
  "Kandy",
  "Kegalle",
  "Kilinochchi",
  "Kurunegala",
  "Mannar",
  "Matale",
  "Matara",
  "Monaragala",
  "Mullaitivu",
  "Nuwara Eliya",
  "Polonnaruwa",
  "Puttalam",
  "Ratnapura",
  "Trincomalee",
  "Vavuniya",
];

const BANK_ACCOUNTS = [
  {
    bank: "Bank of Ceylon",
    accountNumber: "9953783",
    accountName: "N P G N NIMASHA",
    branch: "Makandura Branch (267)",
  },
];

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const designId = searchParams.get("design");
  const sizeParam = searchParams.get("size") || "M";
  const qtyParam = Math.max(1, parseInt(searchParams.get("qty") || "1", 10) || 1);
  const fromCart = searchParams.get("fromCart") === "1";

  const [items, setItems] = useState([]);
  const [loadingItems, setLoadingItems] = useState(true);

  // Delivery Details
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [district, setDistrict] = useState("");
  const [postalCode, setPostalCode] = useState("");

  // Payment
  const [paymentSlip, setPaymentSlip] = useState(null);
  const [paymentSlipName, setPaymentSlipName] = useState("");
  const [copiedField, setCopiedField] = useState(null);
  const paymentSlipInputRef = useRef(null);

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedOrder, setSubmittedOrder] = useState(null);

  useEffect(() => {
    const user = getStoredUser();
    if (user) {
      if (user.name) setFullName(user.name);
      if (user.phone) setPhone(user.phone);
      if (user.email) setEmail(user.email);
      if (user.address) setDeliveryAddress(user.address);
    }

    if (fromCart) {
      try {
        const raw = localStorage.getItem("celoura_cart");
        const cart = raw ? JSON.parse(raw) : [];
        setItems(Array.isArray(cart) ? cart : []);
      } catch {
        setItems([]);
      }
      setLoadingItems(false);
      return;
    }

    if (designId) {
      const cached = getSavedDesigns();
      const localMatch = cached.find(
        (d) => String(d.id).toLowerCase() === designId.toLowerCase()
      );
      if (localMatch) {
        setItems([
          {
            id: localMatch.id,
            title: localMatch.title,
            image: localMatch.image,
            category: localMatch.category,
            size: sizeParam,
            quantity: qtyParam,
            price: Number(localMatch.price || 0),
          },
        ]);
        setLoadingItems(false);
      }

      getAllDesignsApi()
        .then((remoteDesigns) => {
          if (Array.isArray(remoteDesigns)) {
            saveDesigns(remoteDesigns);
            const match = remoteDesigns.find(
              (d) => String(d.id).toLowerCase() === designId.toLowerCase()
            );
            if (match) {
              setItems([
                {
                  id: match.id,
                  title: match.title,
                  image: match.image,
                  category: match.category,
                  size: sizeParam,
                  quantity: qtyParam,
                  price: Number(match.price || 0),
                },
              ]);
            }
          }
        })
        .catch(() => {})
        .finally(() => setLoadingItems(false));
    } else {
      setLoadingItems(false);
    }
  }, [designId, sizeParam, qtyParam, fromCart]);

  const totalAmount = items.reduce(
    (sum, item) => sum + Number(item.price || 0) * (item.quantity || 1),
    0
  );

  const handleCopyBankDetail = async (key, value) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(key);
      setTimeout(() => setCopiedField(null), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  const handlePaymentSlipFile = (file) => {
    if (!file) return;
    const isValidType =
      file.type === "application/pdf" ||
      (file.type && file.type.startsWith("image/"));
    if (!isValidType) {
      setErrors((prev) => ({
        ...prev,
        paymentSlip: "Please upload a JPG, PNG, or PDF transfer receipt slip.",
      }));
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setErrors((prev) => ({
        ...prev,
        paymentSlip: "Receipt slip must be under 10MB.",
      }));
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      setPaymentSlip(e.target.result);
      setPaymentSlipName(file.name);
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy.paymentSlip;
        return copy;
      });
    };
    reader.readAsDataURL(file);
  };

  const validate = () => {
    const errs = {};
    if (!fullName.trim()) errs.fullName = "Full Name is required";
    if (!phone.trim()) {
      errs.phone = "Phone number is required";
    } else if (!/^[0-9+ ]{9,14}$/.test(phone.trim())) {
      errs.phone = "Please enter a valid phone number (e.g. 0771234567)";
    }
    if (!email.trim()) {
      errs.email = "Email address is required";
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      errs.email = "Please enter a valid email address";
    }
    if (!deliveryAddress.trim()) errs.deliveryAddress = "Delivery address is required";
    if (!district) errs.district = "Please select your district";
    if (!postalCode.trim()) {
      errs.postalCode = "Postal code is required";
    } else if (!/^\d{5}$/.test(postalCode.trim())) {
      errs.postalCode = "Please enter a valid 5-digit postal code (e.g. 10100)";
    }
    if (!paymentSlip) {
      errs.paymentSlip = "Please upload your bank transfer receipt slip";
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate() || items.length === 0) return;

    setIsSubmitting(true);
    try {
      const primary = items[0];
      const itemSummary = items
        .map((i) => `${i.title} (Size ${i.size} × ${i.quantity})`)
        .join(", ");

      let newOrder = {
        id: `CEL-${Math.floor(1000 + Math.random() * 9000)}`,
        customerName: fullName.trim(),
        customerPhone: phone.trim(),
        customerEmail: email.trim(),
        deliveryAddress: deliveryAddress.trim(),
        district,
        postalCode: postalCode.trim(),
        designId: primary.id,
        designTitle: items.length > 1 ? `${primary.title} (+${items.length - 1} more)` : primary.title,
        garmentCategory: primary.category || "Ready-to-Order",
        designImage: primary.image || "/images/hero-model.jpg",
        colour: "As Shown",
        fabric: "Standard Collection",
        silhouette: `Size ${primary.size}`,
        neckline: "Standard / As in Design",
        sleeve: "Standard / As in Design",
        status: "Pending",
        totalAmount,
        depositPaid: 0,
        paymentMethod: "Direct Bank Deposit",
        paymentStatus: "Slip Uploaded (Pending Verification)",
        paymentSlip,
        paymentSlipName,
        orderDate: new Date().toISOString().split("T")[0],
        notes: `Items: ${itemSummary}`,
        assignedArtisan: "Celoura Dispatch Team",
      };

      try {
        const saved = await createOrderApi(newOrder);
        if (saved && saved.id) newOrder = saved;
      } catch (err) {
        console.warn("Backend checkout warning (using local fallback):", err);
      }

      addOrder(newOrder);

      if (fromCart && typeof window !== "undefined") {
        localStorage.removeItem("celoura_cart");
        window.dispatchEvent(new Event("celoura_cart_updated"));
      }

      setSubmittedOrder(newOrder);
      window.scrollTo({ top: 60, behavior: "smooth" });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submittedOrder) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <div className="rounded-3xl border border-amber-500/40 bg-[#0d0d14] p-8 sm:p-10 text-center space-y-5 shadow-2xl">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-400">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <span className="font-cinzel text-xs uppercase tracking-[0.25em] text-amber-400 font-bold block">
            Order Placed Successfully
          </span>
          <h1 className="font-cinzel text-2xl sm:text-3xl font-extrabold text-white">
            Thank You, {submittedOrder.customerName}
          </h1>
          <p className="text-xs text-zinc-400">
            Your order <strong className="text-amber-300">{submittedOrder.id}</strong> and payment slip have been received. We will verify your transfer and dispatch within 3–4 working days.
          </p>

          <div className="rounded-2xl border border-zinc-800 bg-black/50 p-4 text-left text-xs space-y-2">
            <div className="flex justify-between">
              <span className="text-zinc-500">Delivery To:</span>
              <span className="text-zinc-200 text-right">{submittedOrder.deliveryAddress}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">District / Postal:</span>
              <span className="text-zinc-200">
                {submittedOrder.district} · {submittedOrder.postalCode}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">Total Amount:</span>
              <strong className="text-amber-300">
                LKR {Number(submittedOrder.totalAmount || 0).toLocaleString()}.00
              </strong>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            <Link
              href={`/track?orderId=${encodeURIComponent(submittedOrder.id)}`}
              className="btn-gold rounded-full px-7 py-3 text-xs font-bold uppercase tracking-wider text-black inline-flex items-center justify-center gap-2"
            >
              <span>Track Order</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/"
              className="btn-gold-outline rounded-full px-7 py-3 text-xs font-semibold text-amber-300 inline-flex items-center justify-center"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (loadingItems) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-8 space-y-3">
        <Loader2 className="h-8 w-8 text-amber-400 animate-spin" />
        <p className="font-cinzel text-xs uppercase tracking-widest text-amber-300">
          Preparing Checkout...
        </p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center space-y-4">
        <ShoppingBag className="h-10 w-10 text-amber-400 mx-auto" />
        <h1 className="font-cinzel text-2xl font-bold text-white">No Items to Checkout</h1>
        <p className="text-xs text-zinc-400">
          Select an outfit from our collection before proceeding to delivery details.
        </p>
        <Link
          href="/catalogue"
          className="btn-gold inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-bold text-black"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Browse Collection</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-amber-300 mb-3"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Shop</span>
        </Link>
        <h1 className="font-cinzel text-3xl sm:text-4xl font-extrabold text-white">
          Checkout &amp; Delivery Details
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-12 items-start">
        {/* Left: Delivery Details + Direct Bank Deposit */}
        <div className="lg:col-span-7 space-y-6">
          {/* 1. Delivery Details */}
          <div className="rounded-3xl border border-zinc-800 bg-[#0d0d12] p-6 sm:p-8 space-y-5 shadow-2xl">
            <div className="flex items-center gap-2.5 border-b border-amber-500/30 pb-3">
              <Truck className="h-5 w-5 text-amber-400" />
              <h2 className="font-cinzel text-lg font-bold text-white">
                1. Delivery Details
              </h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-300 block mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Priyantha Perera"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3.5 py-2.5 text-xs text-white focus:border-amber-400 focus:outline-none"
                />
                {errors.fullName && <p className="text-[11px] text-red-400 mt-1">{errors.fullName}</p>}
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-zinc-300 block mb-1.5">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    placeholder="e.g. 0771234567"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3.5 py-2.5 text-xs text-white focus:border-amber-400 focus:outline-none"
                  />
                  {errors.phone && <p className="text-[11px] text-red-400 mt-1">{errors.phone}</p>}
                </div>

                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-zinc-300 block mb-1.5">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    placeholder="e.g. priyantha@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3.5 py-2.5 text-xs text-white focus:border-amber-400 focus:outline-none"
                  />
                  {errors.email && <p className="text-[11px] text-red-400 mt-1">{errors.email}</p>}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-300 block mb-1.5">
                  Delivery Address *
                </label>
                <textarea
                  rows={3}
                  placeholder="Street address, City, Sri Lanka"
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3.5 py-2.5 text-xs text-white focus:border-amber-400 focus:outline-none"
                />
                {errors.deliveryAddress && (
                  <p className="text-[11px] text-red-400 mt-1">{errors.deliveryAddress}</p>
                )}
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-zinc-300 block mb-1.5">
                    District *
                  </label>
                  <select
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3.5 py-2.5 text-xs text-white focus:border-amber-400 focus:outline-none"
                  >
                    <option value="">Select District</option>
                    {SRI_LANKAN_DISTRICTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                  {errors.district && <p className="text-[11px] text-red-400 mt-1">{errors.district}</p>}
                </div>

                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-zinc-300 block mb-1.5">
                    Postal Code *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 10100"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3.5 py-2.5 text-xs text-white focus:border-amber-400 focus:outline-none"
                  />
                  {errors.postalCode && (
                    <p className="text-[11px] text-red-400 mt-1">{errors.postalCode}</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* 2. Payment Method: Direct Bank Deposit */}
          <div className="rounded-3xl border border-zinc-800 bg-[#0d0d12] p-6 sm:p-8 space-y-5 shadow-2xl">
            <div className="flex items-center gap-3 rounded-2xl border border-amber-400 bg-amber-500/10 p-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
                <Landmark className="h-5 w-5" />
              </div>
              <div>
                <strong className="text-sm font-bold text-white block">
                  Direct Bank Deposit
                </strong>
                <span className="text-xs text-zinc-400">
                  Transfer manually and upload payment slip
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-dashed border-amber-500/40 bg-zinc-950/80 p-5 space-y-4">
              <h4 className="font-cinzel text-center text-sm font-bold uppercase tracking-widest text-white">
                Bank Accounts
              </h4>

              {BANK_ACCOUNTS.map((acc) => {
                const numKey = `${acc.accountNumber}-number`;
                const nameKey = `${acc.accountNumber}-name`;
                return (
                  <div
                    key={acc.accountNumber}
                    className="rounded-xl border border-amber-500/25 bg-black/60 p-4 space-y-2 text-xs"
                  >
                    <div className="font-cinzel text-sm font-bold text-amber-400">
                      {acc.bank}
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-zinc-300">
                        <strong className="text-white">Account Number:</strong> {acc.accountNumber}
                      </p>
                      <button
                        type="button"
                        onClick={() => handleCopyBankDetail(numKey, acc.accountNumber)}
                        className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] text-amber-400 hover:bg-amber-500/10"
                      >
                        {copiedField === numKey ? (
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-zinc-300">
                        <strong className="text-white">Account Name:</strong> {acc.accountName}
                      </p>
                      <button
                        type="button"
                        onClick={() => handleCopyBankDetail(nameKey, acc.accountName)}
                        className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] text-amber-400 hover:bg-amber-500/10"
                      >
                        {copiedField === nameKey ? (
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                    <p className="text-zinc-300">
                      <strong className="text-white">Branch:</strong> {acc.branch}
                    </p>
                  </div>
                );
              })}

              {/* Upload Transfer Receipt Slip */}
              <div className="space-y-2 pt-1">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-200 block">
                  Upload Transfer Receipt Slip (JPG/PNG/PDF) *
                </label>
                <input
                  ref={paymentSlipInputRef}
                  type="file"
                  accept="image/*,.pdf"
                  className="hidden"
                  onChange={(e) => handlePaymentSlipFile(e.target.files?.[0])}
                />

                {!paymentSlip ? (
                  <button
                    type="button"
                    onClick={() => paymentSlipInputRef.current?.click()}
                    className="w-full rounded-2xl border border-dashed border-zinc-700 bg-zinc-900/50 hover:border-amber-400/70 p-7 text-center flex flex-col items-center justify-center gap-2 cursor-pointer"
                  >
                    <UploadCloud className="h-8 w-8 text-amber-400" />
                    <span className="text-xs font-semibold text-white">
                      Click to select slip receipt
                    </span>
                  </button>
                ) : (
                  <div className="rounded-2xl border border-amber-500/40 bg-black/70 p-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      {paymentSlip.startsWith("data:image/") ? (
                        <img
                          src={paymentSlip}
                          alt="Payment Slip"
                          className="h-12 w-12 rounded-lg object-cover border border-amber-400/50 shrink-0"
                        />
                      ) : (
                        <div className="h-12 w-12 rounded-lg bg-amber-500/15 border border-amber-400/40 flex items-center justify-center shrink-0">
                          <FileCheck className="h-6 w-6 text-amber-400" />
                        </div>
                      )}
                      <span className="text-xs font-semibold text-white truncate">
                        {paymentSlipName}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setPaymentSlip(null);
                        setPaymentSlipName("");
                        if (paymentSlipInputRef.current) paymentSlipInputRef.current.value = "";
                      }}
                      className="rounded-full p-2 text-zinc-400 hover:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                )}
                {errors.paymentSlip && (
                  <p className="text-[11px] text-red-400">{errors.paymentSlip}</p>
                )}
              </div>
            </div>
          </div>

          {Object.keys(errors).length > 0 && (
            <div className="rounded-2xl border border-red-500/40 bg-red-500/10 p-4 text-xs text-red-300 flex items-start gap-2.5">
              <AlertCircle className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
              <span>Please complete all required delivery details and upload your payment slip.</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-gold w-full rounded-full py-4 text-xs font-extrabold uppercase tracking-wider text-black shadow-gold-md flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Placing Your Order...</span>
              </>
            ) : (
              <>
                <span>Confirm &amp; Place Order</span>
                <CheckCircle2 className="h-4 w-4" />
              </>
            )}
          </button>
        </div>

        {/* Right: Order Summary */}
        <div className="lg:col-span-5 rounded-3xl border border-amber-500/30 bg-[#0d0d12] p-6 space-y-4 shadow-2xl">
          <h3 className="font-cinzel text-base font-bold text-white border-b border-zinc-800 pb-3">
            Order Summary
          </h3>

          <div className="space-y-3">
            {items.map((item) => (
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
                    LKR {(Number(item.price || 0) * (item.quantity || 1)).toLocaleString()}.00
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-zinc-800 pt-4 space-y-2 text-xs">
            <div className="flex justify-between text-zinc-400">
              <span>Subtotal</span>
              <span>LKR {totalAmount.toLocaleString()}.00</span>
            </div>
            <div className="flex justify-between text-zinc-400">
              <span>Delivery</span>
              <span className="text-emerald-400">Island Wide</span>
            </div>
            <div className="flex justify-between text-base font-bold text-white border-t border-zinc-800 pt-3">
              <span>Total</span>
              <span className="font-cinzel text-amber-400">
                LKR {totalAmount.toLocaleString()}.00
              </span>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-amber-300 font-cinzel">Loading Checkout...</div>}>
      <CheckoutContent />
    </Suspense>
  );
}
