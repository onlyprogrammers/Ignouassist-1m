"use client"
import { Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

type SiteSearchBoxProps = {
  initialQuery?: string
  materialType?: "all" | "assignment" | "notes"
  placeholder?: string
  buttonLabel?: string
  className?: string
  inputClassName?: string
}

export function SiteSearchBox({
  initialQuery = "",
  materialType = "all",
  placeholder = "Search IGNOU materials, courses, programmes...",
  buttonLabel = "Search",
  className = "",
  inputClassName = "",
}: SiteSearchBoxProps) {
  return (
    <form action="/search" method="get" className={`flex w-full gap-1 ${className}`}>
      {materialType !== "all" && <input type="hidden" name="type" value={materialType} />}
      <div className="relative min-w-0 flex-1 bg-transparent rounded-md border border-gray-300 focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500">
        <Search className="absolute left-3 top-1/2 h-3 w-3 -translate-y-1/2 text-gray-400" />
        <Input
          name="q"
          defaultValue={initialQuery}
          placeholder={placeholder}
          className={`h-8 pl-9 text-xs ${inputClassName}`}
        />
      </div>
      <Button type="submit" className="h-8 shrink-0 py-4">
        <Search className="mr-2 h-4 w-4" />
        {buttonLabel}
      </Button>
    </form>
  )
}
