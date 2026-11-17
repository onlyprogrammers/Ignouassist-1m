"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Badge } from "@/components/ui/badge"
import Image from "next/image"
import fulllogo from '@/components/images/logos/fulllogo.png'
import shortlogo from '@/components/images/logos/shortlogo.png'
import { readCart } from "@/components/material-actions"
import { useAuth } from "@/components/auth-provider"
import { previousPapersPath } from "@/lib/previous-paper-routes"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  GraduationCap,
  Menu,
  BookOpen,
  FileText,
  Trophy,
  Users,
  Phone,
  HelpCircle,
  Star,
  Zap,
  Gift,
  Calendar,
  UserCircle,
  LogOut,
  ShoppingCart,
  ChevronDown,
  Settings,
  LayoutDashboard,
  CreditCard,
  Upload,
  ShieldCheck,
  BrainCircuit,
  ListChecks,
  FileQuestion,
  Video,
  Home,
  Download,
} from "lucide-react"

type NavItem = {
  href: string
  label: string
  icon: any
  badge?: string
}

export function SlidingNavbar() {
  const [isOpen, setIsOpen] = useState(false)
  const { user, loading: authLoading, logout } = useAuth()
  const [cartCount, setCartCount] = useState(0)
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    const updateCartCount = () => setCartCount(readCart().length)
    updateCartCount()
    window.addEventListener("ignou-cart-updated", updateCartCount)
    window.addEventListener("storage", updateCartCount)
    return () => {
      window.removeEventListener("ignou-cart-updated", updateCartCount)
      window.removeEventListener("storage", updateCartCount)
    }
  }, [])

  async function handleLogout() {
    await logout()
    router.push("/")
    router.refresh()
  }

  const navItems: NavItem[] = [
    { href: "/browse", label: "Programs", icon: GraduationCap },
    { href: "/assignments", label: "Assignments", icon: FileText, badge: "Popular" },
    { href: "/notes", label: "Notes", icon: BookOpen },
    { href: previousPapersPath, label: "Question Papers", icon: Calendar, badge: "New" },
    { href: "/study-materials", label: "Books", icon: BookOpen },
    { href: "/ai-study-assistant", label: "AI Assistant", icon: BrainCircuit, badge: "AI" },
    { href: "/blog", label: "Blog", icon: Star },
  ]

  const serviceItems: NavItem[] = [
    { href: "/services", label: "All Services", icon: BookOpen },
    { href: "/resources", label: "Browse Resources", icon: BookOpen },
    { href: "/important-questions", label: "Important Questions", icon: FileQuestion },
    { href: "/practice", label: "Practice (MCQ & Tests)", icon: ListChecks },
    { href: "/exam-resources", label: "Exam Resources", icon: Trophy },
    { href: "/gradecard", label: "Grade Card", icon: Trophy },
    { href: "/videos", label: "Videos", icon: Video },
    { href: "/career-guidance", label: "Career Guidance", icon: GraduationCap },
    { href: "/support", label: "Support", icon: HelpCircle },
    { href: "/blog", label: "Blog", icon: Star },
    { href: "/faq", label: "FAQ", icon: HelpCircle },

  ]

  const bottomNavItems: NavItem[] = [
    { href: "/", label: "Home", icon: Home },
    { href: "/browse", label: "Study", icon: BookOpen },
    { href: "/ai-study-assistant", label: "AI", icon: BrainCircuit },
    { href: "/downloads", label: "Downloads", icon: Download },
    { href: user ? "/profile" : "/signin?returnTo=%2Fprofile", label: "Profile", icon: UserCircle },
  ]

  return (
    <>
      {/* Desktop Navigation */}
      <nav className="hidden lg:block border-b bg-white/95 backdrop-blur-sm sticky top-0 z-50 shadow-sm">
        <div className="mx-auto w-full max-w-[1440px] px-3 py-2 xl:px-5">
          <div className="flex min-w-0 items-center justify-between gap-3">
            <Link href="/" className="flex shrink-0 items-center group">
              
              <div>
                 <Image
                  
                    src={fulllogo}
                    alt="IGNOU STUDY GUIDE Logo"
                    width={112}
                    height={40}
                    className="h-auto w-[98px] object-contain xl:w-[120px]"
                  />
                
              </div>
            </Link>

            <div className="flex min-w-0 flex-1 items-center justify-center gap-1.5 xl:gap-2.5">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="h-8 shrink-0 px-2 text-xs text-gray-600 hover:text-blue-600 xl:px-3 xl:text-sm">
                    Services
                    <ChevronDown className="h-3.5 w-3.5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-52">
                  {serviceItems.map((item) => (
                    <DropdownMenuItem key={`${item.href}-${item.label}`} asChild>
                      <Link href={item.href} className="flex w-full items-center gap-2">
                        <item.icon className="h-4 w-4 text-blue-600" />
                        <span>{item.label}</span>
                      </Link>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
              {navItems.map((item) => (
                <Link
                  key={`${item.href}-${item.label}`}
                  href={item.href}
                  className={`group relative h-8 shrink-0 items-center gap-1 rounded-md px-1.5 text-xs font-medium text-gray-600 transition-all duration-300 hover:bg-blue-50 hover:text-blue-600 xl:px-2 xl:text-sm ${
                    ["/about", "/contact", "/faq"].includes(item.href) ? "hidden xl:flex" : "flex"
                  }`}
                >
                  <item.icon className="h-3.5 w-3.5 xl:h-4 xl:w-4" />
                  <span className="whitespace-nowrap">{item.label}</span>
                  {item.badge && (
                    <Badge variant="secondary" className="absolute -right-2 -top-1.5 h-3.5 rounded-full bg-blue-100 px-1 text-[8px] font-bold leading-none text-blue-700 ring-1 ring-white xl:-right-3">
                      {item.badge}
                    </Badge>
                  )}
                  <div className="absolute -bottom-1 left-0 w-0 h-0.5 bg-blue-600 group-hover:w-full transition-all duration-300"></div>
                </Link>
              ))}
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <Link href="/cart" aria-label={`Shopping cart${cartCount > 0 ? `, ${cartCount} items` : ''}`}>
                <Button aria-label={`Shopping cart${cartCount > 0 ? `, ${cartCount} items` : ''}`} variant="outline" className="relative h-8 px-2 hover:bg-blue-50 hover:border-blue-300 text-xs transition-all duration-300 bg-transparent xl:px-3">
                  <ShoppingCart className="mr-0 h-4 w-4" />
                  
                  {cartCount > 0 && (
                    <span className="absolute px-1 -right-2 -top-2 rounded-full bg-blue-600 px-1.5 text-[10px] font-bold text-white">
                      {cartCount}
                    </span>
                  )}
                </Button>
              </Link>
              {authLoading ? null : user ? (
                <>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" className="h-8 px-2 hover:bg-blue-50 hover:border-blue-300 text-xs transition-all duration-300 bg-transparent xl:px-3">
                        <UserCircle className="mr-1 h-4 w-4" />
                        Profile
                        <ChevronDown className="ml-1 h-3 w-3" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-52">
                      {[
                        { href: "/profile", label: "Dashboard", icon: LayoutDashboard },
                        { href: "/profile/purchases", label: "Purchases", icon: CreditCard },
                        { href: "/profile/materials", label: "My Materials", icon: Upload },
                        { href: "/profile/settings", label: "Settings", icon: Settings },
                      ].map((item) => (
                        <DropdownMenuItem key={item.href} asChild>
                          <Link href={item.href} className="flex w-full items-center gap-2">
                            <item.icon className="h-4 w-4 text-blue-600" />
                            <span>{item.label}</span>
                          </Link>
                        </DropdownMenuItem>
                      ))}
                      {user.role === "admin" && (
                        <DropdownMenuItem asChild>
                          <Link href="/admin" className="flex w-full items-center gap-2">
                            <ShieldCheck className="h-4 w-4 text-blue-600" />
                            <span>Admin Panel</span>
                          </Link>
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                  
                </>
              ) : (
                <>
                  <Link href="/signin">
                    <Button
                      variant="outline"
                      className="h-8 px-2 hover:bg-blue-50 text-xs hover:border-blue-300 transition-all duration-300 bg-transparent xl:px-3"
                    >
                      Sign In
                    </Button>
                  </Link>
                  <Link href="/signup">
                    <Button className="h-8 bg-gradient-to-r from-blue-600 to-purple-600 px-2 text-xs hover:from-blue-700 hover:to-purple-700 transition-all duration-300 shadow-lg hover:shadow-xl xl:px-3">
                      <Zap className="mr-1 h-1 w-1" />
                      Get Started
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Navigation */}
      <nav className="lg:hidden border-b bg-white/95 backdrop-blur-sm sticky top-0 z-50 shadow-sm">
        <div className="container mx-auto px-3 py-3">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center space-x-2">
             <Image
                    src={fulllogo}
                    alt="IGNOU STUDY GUIDE Logo"
                    width={100}
                    height={30}
                    style={{ height: 'auto' }}
                    className="object-contain"
                  />
                
            </Link>

            <div className="flex items-center gap-1">
              <Link href="/cart" aria-label={`Shopping cart${cartCount > 0 ? `, ${cartCount} items` : ''}`}>
                <Button aria-label={`Shopping cart${cartCount > 0 ? `, ${cartCount} items` : ''}`} variant="ghost" size="icon" className="hover:bg-blue-50 h-8 w-8 relative">
                  <ShoppingCart className="h-4 w-4" />
                  {cartCount > 0 && (
                    <span className="absolute -right-1 -top-1 rounded-full bg-blue-600 px-1 py-0.5 text-[9px] font-bold text-white">
                      {cartCount}
                    </span>
                  )}
                </Button>
              </Link>
              <Link href={user ? "/profile" : "/signin?returnTo=%2Fprofile"}>
                <Button variant="ghost" size="icon" className="hover:bg-blue-50 h-8 w-8" aria-label="Profile">
                  <UserCircle className="h-4 w-4" />
                </Button>
              </Link>
              <Sheet open={isOpen} onOpenChange={setIsOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="hover:bg-blue-50 h-8 w-8" aria-label="Open navigation menu">
                    <Menu className="h-5 w-5" />
                  </Button>
                </SheetTrigger>
              <SheetContent side="left" className="w-72 p-0">
                <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
                <div className="flex flex-col h-full bg-gradient-to-b from-blue-50 to-white">
                  {/* Header - Reduced padding */}
                  <div className="p-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
                    <div className="flex items-center space-x-2">
                      <GraduationCap className="h-8 w-8" />
                      <div>
                        <h2 className="text-lg font-bold">Ignou Study Guide</h2>
                      </div>
                    </div>
                  </div>

                  {/* Navigation Items - Reduced spacing */}
                  <div className="flex-1 py-3 overflow-y-auto">
                    <div className="space-y-1 px-3">
                      {[...serviceItems, ...navItems].map((item, index) => (
                        <Link
                          key={`${item.href}-${item.label}`}
                          href={item.href}
                          onClick={() => setIsOpen(false)}
                          className="group relative flex items-center space-x-2 rounded-lg px-3 py-2 transition-all duration-300 hover:bg-blue-100"
                          style={{ animationDelay: `${index * 50}ms` }}
                        >
                          <div className="p-1.5 rounded-lg bg-white shadow-sm group-hover:shadow-md transition-all duration-300">
                            <item.icon className="h-4 w-4 text-blue-600" />
                          </div>
                          <div className="flex-1">
                            <span className="text-sm font-medium text-gray-700 group-hover:text-blue-700">
                              {item.label}
                            </span>
                            {item.badge && (
                              <Badge variant="secondary" className="absolute right-2 top-1.5 h-4 rounded-full bg-blue-100 px-1.5 text-[9px] font-bold leading-none text-blue-700">
                                {item.badge}
                              </Badge>
                            )}
                          </div>
                        </Link>
                      ))}
                      <Link
                        href="/cart"
                        onClick={() => setIsOpen(false)}
                        className="flex items-center space-x-2 px-3 py-2 rounded-lg hover:bg-blue-100 transition-all duration-300 group"
                      >
                        <div className="p-1.5 rounded-lg bg-white shadow-sm group-hover:shadow-md transition-all duration-300">
                          <ShoppingCart className="h-4 w-4 text-blue-600" />
                        </div>
                        <div className="flex-1">
                          <span className="text-sm font-medium text-gray-700 group-hover:text-blue-700">
                            Cart
                          </span>
                          {cartCount > 0 && (
                            <Badge variant="secondary" className="ml-1 text-xs bg-blue-100 text-blue-700">
                              {cartCount}
                            </Badge>
                          )}
                        </div>
                      </Link>
                    </div>

                    {/* Special Offers - Reduced padding */}
                    <div className="mx-3 mt-4 p-3 bg-gradient-to-r from-green-100 to-blue-100 rounded-lg border border-green-200">
                      <div className="flex items-center space-x-2 mb-1">
                        <Gift className="h-4 w-4 text-green-600" />
                        <span className="text-sm font-semibold text-green-800">Special Offer!</span>
                      </div>
                      <p className="text-xs text-green-700 mb-2">Get 50% off on premium assignments this month!</p>
                      <Button size="sm" className="w-full bg-green-600 hover:bg-green-700 text-xs py-1">
                        Claim Offer
                      </Button>
                    </div>
                  </div>

                  {/* Footer - Reduced padding */}
                  <div className="p-4 border-t bg-gray-50">
                    <div className="space-y-2">
                      {authLoading ? null : user ? (
                        <>
                          <Link href="/profile" onClick={() => setIsOpen(false)}>
                            <Button variant="outline" className="w-full bg-transparent text-sm py-2">
                              <UserCircle className="mr-1 h-3 w-3" />
                              Profile
                            </Button>
                          </Link>
                          <Link href="/profile/settings" onClick={() => setIsOpen(false)}>
                            <Button variant="outline" className="w-full bg-transparent text-sm py-2">
                              <Settings className="mr-1 h-3 w-3" />
                              Settings
                            </Button>
                          </Link>
                          <Button
                            className="w-full bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-sm py-2"
                            onClick={() => { setIsOpen(false); handleLogout() }}
                          >
                            <LogOut className="mr-1 h-3 w-3" />
                            Logout
                          </Button>
                        </>
                      ) : (
                        <>
                          <Link href="/signin" onClick={() => setIsOpen(false)}>
                            <Button variant="outline" className="w-full bg-transparent text-sm py-2">
                              Sign In
                            </Button>
                          </Link>
                          <Link href="/signup" onClick={() => setIsOpen(false)}>
                            <Button className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-sm py-2">
                              <Star className="mr-1 h-3 w-3" />
                              Get Started Free
                            </Button>
                          </Link>
                        </>
                      )}
                    </div>

                    <div className="mt-3 text-center">
                      <p className="text-xs text-gray-500">Trusted by 50,000+ students</p>
                      <div className="flex justify-center mt-1">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className="h-2.5 w-2.5 fill-yellow-400 text-yellow-400" />
                        ))}
                        <span className="ml-1 text-xs text-gray-600">4.8/5</span>
                      </div>
                    </div>
                  </div>
                </div>
              </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </nav>

      <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200 bg-white/95 px-2 py-1.5 shadow-[0_-8px_24px_rgba(15,23,42,0.08)] backdrop-blur-sm lg:hidden" aria-label="Mobile bottom navigation">
        <div className="mx-auto grid max-w-md grid-cols-5 gap-1">
          {bottomNavItems.map((item) => {
            const active = item.href === "/" ? pathname === "/" : pathname?.startsWith(item.href.split("?")[0])
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`flex min-h-11 flex-col items-center justify-center rounded-lg px-1 text-[10px] font-semibold transition ${
                  active ? "bg-blue-50 text-blue-700" : "text-slate-500 hover:bg-slate-50 hover:text-blue-600"
                }`}
                aria-current={active ? "page" : undefined}
              >
                <item.icon className="mb-0.5 h-4 w-4" />
                <span className="truncate">{item.label}</span>
              </Link>
            )
          })}
        </div>
      </nav>
    </>
  )
}
