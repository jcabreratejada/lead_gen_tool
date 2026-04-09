import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import LeadModal from '../components/LeadModal'
import { Plus, Building2, Mail, Phone } from 'lucide-react'

const STAGES = [
  { key: 'new', label: 'New Lead', color: 'bg-slate-500' },
  { key: 'contacted', label: 'Contacted', color: 'bg-blue-500' },
  { key: 'qualified', label: 'Qualified', color: 'bg-yellow-500' },
  { key: 'proposal', label: 'Proposal Sent', color: 'bg-purple-500' },
  { key: 'won', label: 'Won', color: 'bg-green-500' },
  { key: 'lost', label: 'Lost', color: 'bg-red-400' },
]

const STAGE_BG = {
  new: 'bg-slate-50 border-slate-200',
  contacted: 'bg-blue-50 border-blue-200',
  qualified: 'bg-yellow-50 border-yellow-200',
  proposal: 'bg-purple-50 border-purple-200',
  won: 'bg-green-50 border-green-200',
  lost: 'bg-red-50 border-red-200',
}

export default function Pipeline() {
  const [leads, setLeads] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [movingId, setMovingId] = useState(null)

  useEffect(() => {
    fetchLeads()
  }, [])

  async function fetchLeads() {
    setLoading(true)
    const { data } = await supabase
      .from('leads')
      .select('*')
      .order('created_at', { ascending: false })
    setLeads(data || [])
    setLoading(false)
  }

  async function moveStage(leadId, newStage) {
    setMovingId(leadId)
    await supabase.from('leads').update({ stage: newStage }).eq('id', leadId)
    setLeads((prev) =>
      prev.map((l) => (l.id === leadId ? { ...l, stage: newStage } : l))
    )
    setMovingId(null)
  }

  const byStage = STAGES.reduce((acc, s) => {
    acc[s.key] = leads.filter((l) => l.stage === s.key)
    return acc
  }, {})

  return (
    <div className="p-8 h-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Pipeline</h1>
          <p className="text-slate-500 text-sm mt-1">Drag leads through your sales stages</p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Lead
        </button>
      </div>

      {loading ? (
        <div className="text-slate-400 text-center py-12">Loading pipeline...</div>
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-thin">
          {STAGES.map(({ key, label, color }) => (
            <div key={key} className="flex-shrink-0 w-64">
              {/* Column Header */}
              <div className="flex items-center gap-2 mb-3">
                <div className={`w-2.5 h-2.5 rounded-full ${color}`} />
                <span className="font-semibold text-sm text-slate-700">{label}</span>
                <span className="ml-auto bg-slate-200 text-slate-600 text-xs font-bold px-2 py-0.5 rounded-full">
                  {byStage[key].length}
                </span>
              </div>

              {/* Cards */}
              <div className={`min-h-32 rounded-xl border p-2 space-y-2 ${STAGE_BG[key]}`}>
                {byStage[key].length === 0 && (
                  <p className="text-xs text-slate-400 text-center py-4">No leads</p>
                )}
                {byStage[key].map((lead) => (
                  <div
                    key={lead.id}
                    className={`bg-white rounded-lg p-3 shadow-sm border border-slate-100 ${
                      movingId === lead.id ? 'opacity-50' : ''
                    }`}
                  >
                    <Link to={`/leads/${lead.id}`} className="block mb-2">
                      <p className="font-semibold text-sm text-slate-800 hover:text-indigo-600">
                        {lead.first_name} {lead.last_name}
                      </p>
                      {lead.business_name && (
                        <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                          <Building2 className="w-3 h-3" />
                          {lead.business_name}
                        </p>
                      )}
                    </Link>
                    {lead.email && (
                      <p className="text-xs text-slate-400 flex items-center gap-1 truncate">
                        <Mail className="w-3 h-3 flex-shrink-0" />
                        {lead.email}
                      </p>
                    )}
                    {lead.phone && (
                      <p className="text-xs text-slate-400 flex items-center gap-1">
                        <Phone className="w-3 h-3" />
                        {lead.phone}
                      </p>
                    )}

                    {/* Move Stage */}
                    <div className="mt-3 pt-2 border-t border-slate-100">
                      <select
                        value={lead.stage}
                        onChange={(e) => moveStage(lead.id, e.target.value)}
                        disabled={movingId === lead.id}
                        className="w-full text-xs border border-slate-200 rounded px-2 py-1 bg-slate-50 focus:outline-none focus:ring-1 focus:ring-indigo-400"
                      >
                        {STAGES.map((s) => (
                          <option key={s.key} value={s.key}>{s.label}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <LeadModal
          lead={null}
          onClose={() => setModalOpen(false)}
          onSave={() => { setModalOpen(false); fetchLeads() }}
        />
      )}
    </div>
  )
}
