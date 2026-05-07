'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Trophy, Lock, Mail } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      const supabase = createClient()
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) throw error
      router.push('/admin')
      router.refresh()
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex" style={{ background: 'linear-gradient(135deg, #020B2D 0%, #0A1B52 55%, #0C2080 100%)' }}>
      {/* Left panel — branding (hidden on mobile) */}
      <div className="hidden lg:flex lg:w-1/2 flex-col items-center justify-center p-12 relative">
        <div className="absolute inset-0 hero-dots opacity-60" />
        <div className="relative text-center">
          <div className="h-24 w-24 mx-auto rounded-3xl bg-gradient-to-br from-amber-400 to-amber-500 flex items-center justify-center mb-8 shadow-gold animate-float">
            <Trophy className="h-12 w-12 text-[#0D1635]" />
          </div>
          <h1 className="text-4xl font-black text-white mb-3">FCL Admin</h1>
          <p className="text-blue-200/70 text-lg">Farara Cricket League</p>
          <p className="text-blue-300/50 text-sm mt-2 italic">&ldquo;Village Cricket, Champions Made&rdquo;</p>

          <div className="mt-12 grid grid-cols-3 gap-4 max-w-sm">
            {[{ v: '8', l: 'Teams' }, { v: '120+', l: 'Players' }, { v: '28', l: 'Matches' }].map(s => (
              <div key={s.l} className="bg-white/5 border border-white/10 rounded-2xl p-4 text-center">
                <div className="text-xl font-black text-white">{s.v}</div>
                <div className="text-xs text-blue-200/50 mt-0.5">{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel — login form */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          {/* Mobile logo */}
          <div className="lg:hidden text-center mb-8">
            <div className="h-16 w-16 mx-auto rounded-2xl bg-gradient-to-br from-amber-400 to-amber-500 flex items-center justify-center mb-4 shadow-gold">
              <Trophy className="h-8 w-8 text-[#0D1635]" />
            </div>
            <h1 className="text-2xl font-black text-white">FCL Admin</h1>
            <p className="text-blue-200/60 text-sm mt-1">Farara Cricket League</p>
          </div>

          <div className="bg-white rounded-3xl p-8 shadow-[0_24px_80px_rgba(0,0,0,0.4)]">
            <div className="mb-7">
              <h2 className="text-2xl font-extrabold text-[#0D1635]">Welcome back</h2>
              <p className="text-[#94A3C4] text-sm mt-1">Sign in to manage the tournament</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email">Email Address</Label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#94A3C4]" />
                  <Input
                    id="email" type="email" placeholder="admin@fcl.com"
                    value={email} onChange={e => setEmail(e.target.value)}
                    required autoComplete="email" className="pl-10"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#94A3C4]" />
                  <Input
                    id="password" type="password" placeholder="••••••••"
                    value={password} onChange={e => setPassword(e.target.value)}
                    required autoComplete="current-password" className="pl-10"
                  />
                </div>
              </div>

              <Button type="submit" variant="cricket" size="lg" className="w-full rounded-xl mt-2" disabled={loading}>
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Signing in...
                  </span>
                ) : 'Sign In to Admin'}
              </Button>
            </form>

            <div className="mt-6 pt-5 border-t border-[#EEF2FF] text-center">
              <p className="text-xs text-[#94A3C4]">FCL Tournament Management System</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
