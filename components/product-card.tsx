"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Star, Download, ShoppingCart, Eye, Zap } from "lucide-react";
import { AddToCartButton } from "@/components/material-actions";
import { getMaterialPath } from "@/lib/seo";

interface ProductCardProps {
  id: string;
  code: string;
  title: string;
  program: string;
  semester: string;
  price: number;
  originalPrice?: number;
  type: "free" | "premium";
  rating: number;
  reviews: number;
  downloads: number;
  description: string;
  image: string;
  category: "assignment" | "note" | "paper";
  linkPrefix?: string;
  fileUrl?: string;
}

const categoryStyle = {
  assignment: { bg: "bg-violet-50", text: "text-violet-700", bar: "bg-violet-500" },
  note:       { bg: "bg-blue-50",   text: "text-blue-700",   bar: "bg-blue-500"   },
  paper:      { bg: "bg-amber-50",  text: "text-amber-700",  bar: "bg-amber-500"  },
};

export default function ProductCard({
  id, code, title, program, semester, price, originalPrice,
  type, rating, reviews, downloads, description, image, category, linkPrefix, fileUrl,
}: ProductCardProps) {
  const discount = originalPrice
    ? Math.round(((originalPrice - price) / originalPrice) * 100)
    : 0;

  const itemLink = getMaterialPath({
    id, title, material_type: category, programme: program, course_code: code, semester,
  });

  const cartItem = {
    id,
    title: `${code} - ${title}`,
    programme: program,
    courseCode: code,
    semester,
    materialType: category,
    pricePaise: Math.round(price * 100),
    image,
  };

  const cs = categoryStyle[category] ?? categoryStyle.assignment;

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md h-full">
      {/* Thumbnail */}
      <Link href={itemLink} className="relative block h-[80px] shrink-0 overflow-hidden bg-slate-50">
        <img
          src={image || "/placeholder.svg"}
          alt={title}
          className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
        />
        {/* Type bar */}
        <div className={`absolute bottom-0 left-0 right-0 h-0.5 ${cs.bar}`} />
        {/* Badges */}
        <div className="absolute left-1.5 top-1.5 flex flex-col gap-1">
          {type === "free" ? (
            <span className="rounded-md bg-green-500 px-1.5 py-0.5 text-[9px] font-black text-white leading-none">FREE</span>
          ) : (
            <span className="rounded-md bg-indigo-600 px-1.5 py-0.5 text-[9px] font-black text-white leading-none">PRO</span>
          )}
          {discount > 0 && (
            <span className="rounded-md bg-red-500 px-1.5 py-0.5 text-[9px] font-black text-white leading-none">-{discount}%</span>
          )}
        </div>
        {/* Rating */}
        <div className="absolute right-1.5 top-1.5 flex items-center gap-0.5 rounded-md bg-white/90 px-1.5 py-0.5 text-[9px] font-bold text-slate-700 shadow-sm">
          <Star className="h-2.5 w-2.5 fill-amber-400 text-amber-400" />
          {rating.toFixed(1)}
        </div>
      </Link>

      {/* Body */}
      <div className="flex flex-1 flex-col px-2 py-1.5 gap-1">
        {/* Code + category chip */}
        <div className="flex items-center justify-between gap-1">
          <span className="text-[10px] font-black text-slate-400 tracking-wide uppercase">{code}</span>
          <span className={`rounded-full px-1.5 py-0.5 text-[8px] font-bold ${cs.bg} ${cs.text}`}>
            {category}
          </span>
        </div>

        {/* Title */}
        <Link href={itemLink}>
          <h3 className="line-clamp-2 text-[11px] font-bold leading-tight text-slate-900 group-hover:text-blue-600 transition-colors">
            {title}
          </h3>
        </Link>

        {/* Downloads */}
        <div className="flex items-center gap-1 text-[9px] text-slate-400">
          <Download className="h-2.5 w-2.5" />
          {downloads.toLocaleString()} downloads
        </div>

        {/* Price + actions */}
        <div className="mt-auto flex items-center justify-between gap-1 pt-1 border-t border-slate-100">
          <div className="flex items-baseline gap-1">
            <span className="text-[13px] font-extrabold text-slate-900">
              {price === 0 ? "FREE" : `₹${price}`}
            </span>
            {originalPrice && (
              <span className="text-[9px] text-slate-400 line-through">₹{originalPrice}</span>
            )}
          </div>

          {type === "free" ? (
            <a
              href={fileUrl ? `/api/materials/${id}/download` : "#"}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 rounded-lg bg-green-500 px-2 py-1 text-[9px] font-bold text-white transition hover:bg-green-600"
            >
              <Download className="h-2.5 w-2.5" />
              Get
            </a>
          ) : (
            <div className="flex items-center gap-1">
              <Link
                href={itemLink}
                className="flex items-center gap-1 rounded-lg bg-blue-600 px-2 py-1 text-[9px] font-bold text-white transition hover:bg-blue-700"
              >
                <ShoppingCart className="h-2.5 w-2.5" />
                Buy
              </Link>
              <AddToCartButton
                item={cartItem}
                size="sm"
                label=""
                className="h-6 w-6 rounded-lg p-0 bg-slate-100 hover:bg-slate-200 border-0 text-slate-600"
              />
              <Link
                href={itemLink}
                className="flex h-6 w-6 items-center justify-center rounded-lg bg-slate-100 hover:bg-slate-200 transition"
              >
                <Eye className="h-3 w-3 text-slate-500" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
