import { Card, CardContent } from "@/components/ui/card"

export function ProductCardSkeleton() {
  return (
    <Card className="animate-pulse">
      <CardContent className="p-1.5">
        {/* Image Section */}
        <div className="relative mb-1.5">
          <div className="w-full h-20 bg-gray-200 rounded-md" />

          {/* Badges Skeleton */}
          <div className="absolute top-0.5 left-0.5 flex flex-col gap-0.5">
            <div className="w-10 h-3 bg-gray-300 rounded" />
            <div className="w-12 h-3 bg-gray-300 rounded" />
          </div>

          {/* Programme Tag Skeleton */}
          <div className="absolute top-0.5 right-0.5">
            <div className="w-8 h-3 bg-gray-300 rounded" />
          </div>
        </div>

        {/* Content Section */}
        <div className="space-y-0.5">
          {/* Title Skeleton */}
          <div className="h-3 bg-gray-200 rounded w-3/4 mb-1" />
          <div className="h-2 bg-gray-200 rounded w-2/4 mb-1" />

          {/* Program & Semester Skeleton */}
          <div className="h-2 bg-gray-200 rounded w-1/2 mb-2" />

          {/* Rating Skeleton */}
          <div className="h-2 bg-gray-200 rounded w-1/3 mb-2" />

          {/* Downloads Skeleton */}
          <div className="h-2 bg-gray-200 rounded w-1/4 mb-2" />

          {/* Price Skeleton */}
          <div className="h-3 bg-gray-200 rounded w-1/3 mb-2" />

          {/* Buttons Skeleton */}
          <div className="flex gap-0.5 pt-0.5">
            <div className="flex-1 h-5 bg-gray-300 rounded" />
            <div className="w-5 h-5 bg-gray-300 rounded" />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  )
}
