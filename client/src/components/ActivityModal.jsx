import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import { X, PhoneCall, Mail, CalendarCheck, FileText, Clock } from 'lucide-react'

const TYPES = [
  { key: 'call', label: 'Call', icon: PhoneCall },
  { key: 'email', label: 'Email', icon: Mail },
  { key: 'meeting', label: 'Meeting', icon: CalendarCheck },
  { key: 'note', label: 'Note', icon: FileText },
  { key: 'followup', label: 'Follow-up', icon: Clock },
]

export default function ActivityModal({ leadId, onClose, onSave }) {
  const { org } = useAuth()
  const [form, setForm] = useState({
    type: 'call',
    description: '',
    outcome: '',
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  function set(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.description.trim()) {
      setError('Please enter a description.')
      return
    }
    setSaving(true)
    setError('')

    const { error: err } = await supabase.from('activities').insert({
      lead_id: leadId,
      org_id: org.id,
      type: form.type,
      description: form.description.trim(),
      outcome: form.outcome.trim() || null,
    })

    if (err) {
      setError(err.message)
      setSaving(false)
      return
    }

    onSave()
  }

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h2 className="font-bold text-slate-800 text-lg">Log Activity</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-2 rounded-lg">
              {error}
            </div>
          )}

          {/* Type Selector */}
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-2">Activity Type</label>
            <div className="flex gap-2 flex-wrap">
              {TYPES.map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => set('type', key)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    form.type === key
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Description *
            </label>
            <textarea
              value={form.description}
              onChange={(e) => set('description', e.target.value)}
              rows={3}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
              placeholder={
                form.type === 'call' ? 'Called to discuss loan program options...' :
                form.type === 'email' ? 'Sent intro email with program overview...' :
                form.type === 'meeting' ? 'Met at their location to review business plan...' :
                form.type === 'followup' ? 'Follow up on submitted application...' :
                'Notes about this interaction...'
              }
            />
          </div>

          {/* Outcome */}
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Outcome <span className="text-slate-400 font-normal">(optional)</span>
            </label>
            <input
              type="text"
              value={form.outcome}
              onChange={(e) => set('outcome', e.target.value)}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="e.g. Interested, will call back Thursday"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 border border-slate-200 text-slate-600 hover:bg-slate-50 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
            >
              {saving ? 'Saving...' : 'Log Activity'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
