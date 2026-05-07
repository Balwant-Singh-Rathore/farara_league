'use client'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getSettings, updateSetting } from '@/services/content'
import { QUERY_KEYS } from '@/lib/constants'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { useState, useEffect } from 'react'
import { Settings, Timer } from 'lucide-react'

export default function AdminSettingsPage() {
  const qc = useQueryClient()
  const { data: settings, isLoading } = useQuery({
    queryKey: QUERY_KEYS.settings,
    queryFn: getSettings,
  })

  const [form, setForm] = useState<Record<string, string>>({})

  useEffect(() => {
    if (settings) setForm(settings)
  }, [settings])

  const updateMutation = useMutation({
    mutationFn: ({ key, value }: { key: string; value: string }) => updateSetting(key, value),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.settings })
      toast.success('Setting saved')
    },
    onError: (e: Error) => toast.error(e.message),
  })

  const settingsConfig = [
    { key: 'tournament_name',       label: 'Tournament Name',    type: 'text' },
    { key: 'tournament_short_name', label: 'Short Name',         type: 'text' },
    { key: 'tagline',               label: 'Tagline',            type: 'text' },
    { key: 'default_overs',         label: 'Default Overs',      type: 'number' },
    { key: 'win_points',            label: 'Win Points',         type: 'number' },
    { key: 'tie_points',            label: 'Tie Points',         type: 'number' },
    { key: 'loss_points',           label: 'Loss Points',        type: 'number' },
    { key: 'primary_color',         label: 'Primary Color',      type: 'color' },
    { key: 'secondary_color',       label: 'Secondary Color',    type: 'color' },
  ]

  const showCountdown = form['show_countdown'] === 'true'

  if (isLoading) return (
    <div className="animate-pulse space-y-3 max-w-2xl">
      {[...Array(5)].map((_, i) => <div key={i} className="h-16 bg-[#EEF2FF] rounded-2xl" />)}
    </div>
  )

  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0D1635]">Settings</h1>
        <p className="text-sm text-[#94A3C4] mt-0.5">Tournament configuration</p>
      </div>

      {/* Countdown Timer Toggle */}
      <div className="bg-white rounded-2xl border border-[#D6DFFC] card-shadow overflow-hidden">
        <div className="flex items-center gap-3 px-5 py-4 border-b border-[#F3F6FF]">
          <div className="h-9 w-9 rounded-xl bg-[#EEF2FF] flex items-center justify-center">
            <Timer className="h-4 w-4 text-[#1B2B6B]" />
          </div>
          <div>
            <p className="text-sm font-bold text-[#0D1635]">Countdown Timer</p>
            <p className="text-xs text-[#94A3C4]">Show/hide countdown on the public home page</p>
          </div>
        </div>
        <div className="p-5">
          <label className="flex items-center justify-between gap-4 p-4 rounded-xl bg-[#F3F6FF] border border-[#D6DFFC] cursor-pointer hover:bg-[#EEF2FF] transition-colors">
            <div>
              <div className="text-sm font-semibold text-[#0D1635]">
                {showCountdown ? '🟢 Countdown timer is ON' : '⚫ Countdown timer is OFF'}
              </div>
              <div className="text-xs text-[#94A3C4] mt-0.5">
                When enabled, a countdown to the season start date appears on the home page
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={showCountdown}
              onClick={() => {
                const newVal = showCountdown ? 'false' : 'true'
                setForm(prev => ({ ...prev, show_countdown: newVal }))
                updateMutation.mutate({ key: 'show_countdown', value: newVal })
              }}
              className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none ${showCountdown ? 'bg-[#1B2B6B]' : 'bg-[#D6DFFC]'}`}
            >
              <span
                className={`pointer-events-none inline-block h-6 w-6 rounded-full bg-white shadow-lg transform transition duration-200 ${showCountdown ? 'translate-x-5' : 'translate-x-0'}`}
              />
            </button>
          </label>
        </div>
      </div>

      {/* Other Settings */}
      <div className="bg-white rounded-2xl border border-[#D6DFFC] card-shadow overflow-hidden">
        <div className="flex items-center gap-3 px-5 py-4 border-b border-[#F3F6FF]">
          <div className="h-9 w-9 rounded-xl bg-[#EEF2FF] flex items-center justify-center">
            <Settings className="h-4 w-4 text-[#1B2B6B]" />
          </div>
          <div>
            <p className="text-sm font-bold text-[#0D1635]">Tournament Configuration</p>
            <p className="text-xs text-[#94A3C4]">Save each setting individually</p>
          </div>
        </div>
        <div className="p-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {settingsConfig.map(({ key, label, type }) => (
              <div key={key} className="space-y-1.5">
                <Label className="text-xs font-semibold text-[#6874A0] uppercase tracking-wider">{label}</Label>
                <div className="flex gap-2">
                  {type === 'color' && (
                    <Input
                      type="color"
                      value={form[key] || '#1B2B6B'}
                      onChange={e => setForm({ ...form, [key]: e.target.value })}
                      className="w-12 p-1 h-10 cursor-pointer"
                    />
                  )}
                  <Input
                    type={type === 'color' ? 'text' : type}
                    value={form[key] || ''}
                    onChange={e => setForm({ ...form, [key]: e.target.value })}
                    className="flex-1"
                    placeholder={type === 'color' ? '#1B2B6B' : ''}
                  />
                  <Button
                    size="sm"
                    variant="secondary"
                    className="rounded-xl shrink-0 h-10 text-xs font-semibold"
                    onClick={() => updateMutation.mutate({ key, value: form[key] || '' })}
                    disabled={updateMutation.isPending}
                  >
                    Save
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
