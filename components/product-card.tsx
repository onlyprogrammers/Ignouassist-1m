"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star, Download, Eye, ShoppingCart, Heart } from "lucide-react";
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

  return (
    <Card className="group hover:shadow-lg transition-all duration-300 border border-gray-200 hover:border-gray-300 bg-white">
      <CardContent className="p-2">
        {/* Image Section */}
        <div className="relative mb-1.5 h-[88px]">
          <Link href={itemLink}>
            <img
              src={image || "/placeholder.svg"}
              alt={title}
              className="absolute top-0 left-0 z-0 w-full h-20 sm:h-18 object-cover rounded-md group-hover:scale-105 transition-transform duration-300"
            />
          </Link>

          {/* Badges */}
          <div className="absolute top-0.5 left-0.5 flex flex-col gap-0.5">
            {type === "free" ? (
              <Badge className="bg-green-500 text-white text-[10px] px-1 py-0.5">
                FREE
              </Badge>
            ) : (
              <Badge className="bg-blue-500 text-white text-[10px] px-1 py-0.5">
                PREMIUM
              </Badge>
            )}

            {discount > 0 && (
              <Badge className="bg-red-500 text-white text-[10px] px-1 py-0.5">
                -{discount}%
              </Badge>
            )}
          </div>

          {/* Rating Tag */}
          <div className="absolute top-0.5 right-0.5 flex items-center gap-1 rounded-md bg-white/90 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700 shadow-sm">
            <Star className="h-3 w-3 text-amber-500" />
            {rating.toFixed(1)}
          </div>

          {/* Downloads */}
          <div className="absolute bottom-0.5 right-0.5 flex items-center gap-1 rounded-md bg-white/90 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700 shadow-sm">
            <Download className="h-3 w-3" />
            <span>{downloads.toLocaleString()} </span>
          </div>
        </div>

        {/* Content Section */}
        <div className="space-y-1">
          <Link href={itemLink}>
          {/* Title */}
          
            <h3 className="text-[11px] font-semibold text-gray-900 line-clamp-2 leading-tight transition-colors group-hover:text-blue-600">
              {code} - {title}
            </h3>
          

          {/* Description */}
          <p className="text-[10px] text-gray-600 line-clamp-2">
            {description ||
              "IGNOU study material with quick answers and solved problems."}
          </p>

          {/* Price */}
          <div className="flex items-center gap-1 text-[11px] font-bold text-gray-900">
            {price === 0 ? "FREE" : `₹${price}`}

            {originalPrice && (
              <span className="text-[9px] text-gray-500 line-through">
                ₹{originalPrice}
              </span>
            )}
          </div>
          </Link>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-1 pt-1">
            {type === "free" ? (
              fileUrl ? (
                <a
                  href={`/api/materials/${id}/download`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1"
                >
                  <Button size="sm" className="w-full h-6 text-[10px]">
                    <Download className="mr-1 h-3 w-3" />
                    Download
                  </Button>
                </a>
              ) : (
                <Button size="sm" className="flex-1 h-6 text-[10px]">
                  <Download className="mr-1 h-3 w-3" />
                  Download
                </Button>
              )
            ) : (
              <>
                <Button asChild size="sm" className="flex-1 h-6 text-[10px]">
                  <Link href={itemLink}>
                    <ShoppingCart className="mr-1 h-3 w-3" />
                    Buy
                  </Link>
                </Button>

                <AddToCartButton
                  item={cartItem}
                  size="sm"
                  label=""
                  className="h-6 w-7 px-0 bg-transparent"
                />

                <Button
                  asChild
                  size="sm"
                  variant="outline"
                  className="h-6 px-2 text-[10px] bg-transparent"
                >
                  <Link href={itemLink}>
                    <Eye className="h-3 w-3" />
                  </Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
