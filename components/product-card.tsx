"use client";

import Link from "next/link";
import { Download, Eye, ShoppingCart, Star } from "lucide-react";
import { AddToCartButton } from "@/components/material-actions";
import { getMaterialPath } from "@/lib/seo";
import LazySeqImage from './ui/lazy-seq-image'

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
  assignment: {
    bg: "bg-violet-50",
    text: "text-violet-700",
    bar: "bg-violet-500",
  },
  note: { bg: "bg-blue-50", text: "text-blue-700", bar: "bg-blue-500" },
  paper: { bg: "bg-amber-50", text: "text-amber-700", bar: "bg-amber-500" },
};

export default function ProductCard({
  id,
  code,
  title,
  program,
  semester,
  price,
  originalPrice,
  type,
  rating,
  reviews,
  downloads,
  description,
  image,
  category,
  linkPrefix,
  fileUrl,
}: ProductCardProps) {
  const discount = originalPrice
    ? Math.round(((originalPrice - price) / originalPrice) * 100)
    : 0;

  const itemLink = getMaterialPath({
    id,
    title,
    material_type: category,
    programme: program,
    course_code: code,
    semester,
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
    <article className="group w-full flex h-[178px] flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-200 sm:h-[214px]">
      <Link
        href={itemLink}
        aria-label={`Open ${title}`}
        className="relative block h-[70%] shrink-0 overflow-hidden bg-slate-50 outline-none"
      >
        <LazySeqImage
          src={image || '/placeholder.svg'}
          alt={title}
          className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
        />
        <div className={`absolute bottom-0 left-0 right-0 h-0.5 ${cs.bar}`} />

        <div className="absolute left-1 top-1 flex flex-col gap-1 sm:left-1.5 sm:top-1.5">
          <span
            className={`rounded px-1 py-0.5 text-[8px] font-black leading-none text-white sm:px-1.5 sm:text-[9px] ${type === "free" ? "bg-green-500" : "bg-indigo-600"}`}
          >
            {type === "free" ? "FREE" : "PRO"}
          </span>
          {discount > 0 && (
            <span className="rounded bg-red-500 px-1 py-0.5 text-[8px] font-black leading-none text-white sm:px-1.5 sm:text-[9px]">
              -{discount}%
            </span>
          )}
        </div>

        <div className="absolute right-1 top-1 flex items-center gap-0.5 rounded bg-white/90 px-1 py-0.5 text-[8px] font-bold text-slate-700 shadow-sm sm:right-1.5 sm:top-1.5 sm:px-1.5 sm:text-[9px]">
          <Star className="h-2 w-2 fill-amber-400 text-amber-400 sm:h-2.5 sm:w-2.5" />
          {rating.toFixed(1)}
        </div>
      </Link>

      <div className="flex h-[30%] min-h-0 flex-col gap-0.5 px-1.5 py-1 sm:gap-1 sm:px-2 sm:py-1.5">
        <div className="flex items-center justify-between gap-1 leading-none">
          <span className="truncate text-[8px] font-black uppercase text-slate-400 sm:text-[10px]">
            {code}
          </span>
          <span
            className={`shrink-0 rounded-full px-1 py-0.5 text-[7px] font-bold leading-none sm:px-1.5 sm:text-[8px] ${cs.bg} ${cs.text}`}
          >
            {category}
          </span>
        </div>

        <Link href={itemLink} className="min-h-0 outline-none">
          <h3 className="line-clamp-2 text-[9px] font-bold leading-tight text-slate-900 transition-colors group-hover:text-blue-600 sm:text-[11px]">
            {title}
          </h3>
        </Link>

        <div className="hidden items-center gap-1 text-[9px] text-slate-400 sm:flex">
          <Download className="h-2.5 w-2.5 shrink-0" />
          {downloads.toLocaleString()} downloads
        </div>

        <div className="mt-auto flex items-center justify-between gap-1 border-t border-slate-100 pt-0.5 sm:pt-1">
          <div className="flex min-w-0 items-baseline gap-1">
            <span className="truncate text-[10px] font-extrabold text-slate-900 sm:text-[13px]">
              {price === 0 ? "FREE" : `Rs ${price}`}
            </span>
            {originalPrice && (
              <span className="hidden text-[9px] text-slate-400 line-through sm:inline">
                Rs {originalPrice}
              </span>
            )}
          </div>

          {type === "free" ? (
            <a
              href={fileUrl ? `/api/materials/${id}/download` : "#"}
              download
              className="flex h-5 items-center gap-0.5 rounded bg-green-500 px-1.5 text-[8px] font-bold text-white transition hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-green-300 sm:h-6 sm:gap-1 sm:rounded-lg sm:px-2 sm:text-[9px]"
            >
              <Download className="h-2.5 w-2.5" />
              <span className="hidden sm:inline">Get</span>
            </a>
          ) : (
            <div className="flex items-center gap-1">
              <Link
                href={itemLink}
                className="flex h-5 items-center gap-0.5 rounded bg-blue-600 px-1.5 text-[8px] font-bold text-white transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-300 sm:h-6 sm:gap-1 sm:rounded-lg sm:px-2 sm:text-[9px]"
              >
                <ShoppingCart className="h-2.5 w-2.5" />
                <span className="hidden sm:inline">Buy</span>
              </Link>
              <AddToCartButton
                item={cartItem}
                size="sm"
                label=""
                className="hidden h-6 w-6 rounded-lg border-0 bg-slate-100 p-0 text-slate-600 hover:bg-slate-200 sm:inline-flex"
              />
              <Link
                href={itemLink}
                aria-label={`View ${title}`}
                className="hidden h-6 w-6 items-center justify-center rounded-lg bg-slate-100 transition hover:bg-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-300 sm:flex"
              >
                <Eye className="h-3 w-3 text-slate-500" />
              </Link>
            </div>
          )}
          {/* Get AI solution button for question papers */}
          {category === 'paper' && (
            <button
              type="button"
              onClick={() => {
                // open AI solution viewer
                const params = new URLSearchParams({ id })
                window.open(`/ai/solution?${params.toString()}`, '_blank')
              }}
              className="ml-2 hidden h-6 rounded bg-amber-500 px-2 text-[9px] font-bold text-white hover:bg-amber-600 sm:inline-flex"
            >
              Get solution (AI)
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
