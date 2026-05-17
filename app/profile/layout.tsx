import { SlidingNavbar } from "@/components/sliding-navbar"
import { ProfileAuthGate } from "@/components/profile-auth-gate"
import { ProfileNav } from "@/components/profile-nav"

export default function ProfileLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <SlidingNavbar />
      <ProfileAuthGate>
        <section className="container mx-auto px-4 py-8">
          <div className="grid gap-5 lg:grid-cols-[260px_1fr]">
            <ProfileNav />
            <div>{children}</div>
          </div>
        </section>
      </ProfileAuthGate>
    </main>
  )
}
