import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import LeadModal from '../components/LeadModal'
import { Plus, Search, ChevronRight, Trash2 } from 'lucide-react'

const STAGE_COLORS = {
  new: 'bg-slate-100 text-slate-700',
  contacted: 'bg-blue-100 text-blue-700',
  qualified: 'bg-yellow-100 text-yellow-700',
  proposal: 'bg-purple-100 text-purple-700',
  won: 'bg-green-100 text-green-700',
  lost: 'bg-red-100 text-red-700',
}

const SOURCE_LABELS = {
  manual: 'Manual',
  referral: 'Referral',
  website: 'Website',
  social_media: 'Social Media',
  cold_outreach: 'Cold Outreach',
  event: 'Event',
  other: 'Other',
}

export default function Leads() {
  const [leads, setLeads] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [stageFilter, setStageFilter] = useState('all')
  const [modalOpen, setModalOpen] = useState(false)
  const [editLead, setEditLead] = useState(null)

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

  async function deleteLead(id) {
    if (!confirm('Delete this lead? This cannot be undone.')) return
    await supabase.from('leads').delete().eq('id', id)
    setLeads((prev) => prev.filter((l) => l.id !== id))
  }

  function openAdd() {
    setEditLead(null)
    setModalOpen(true)
  }

  function openEdit(lead) {
    setEditLead(lead)
    setModalOpen(true)
  }

  const filtered = leads.filter((l) => {
    const q = search.toLowerCase()
    const matchesSearch =
      !q ||
      `${l.first_name} ${l.last_name}`.toLowerCase().includes(q) ||
      (l.business_name || '').toLowerCase().includes(q) ||
      (l.email || '').toLowerCase().includes(q)
    const matchesStage = stageFilter === 'all' || l.stage === stageFilter
    return matchesSearch && matchesStage
  })

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Leads</h1>
          <p className="text-slate-500 text-sm mt-1">{leads.length} total leads</p>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Lead
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by name, business, or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
          />
        </div>
        <select
          value={stageFilter}
          onChange={(e) => setStageFilter(e.target.value)}
          className="border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
        >
          <option value="all">All Stages</option>
          <option value="new">New</option>
          <option value="contacted">Contacted</option>
          <option value="qualified">Qualified</option>
          <option value="proposal">Proposal</option>
          <option value="won">Won</option>
          <option value="lost">Lost</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-400">Loading leads...</div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            {leads.length === 0 ? (
              <>
                <p className="font-medium mb-1">No leads yet</p>
                <p className="text-sm">Click "Add Lead" to get started</p>
              </>
            ) : (
              <p>No leads match your search</p>
            )}
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="text-left px-5 py-3 font-semibold text-slate-600">Name</th>
                <th className="text-left px-5 py-3 font-semibold text-slate-600">Business</th>
                <th className="text-left px-5 py-3 font-semibold text-slate-600 hidden md:table-cell">Contact</th>
                <th className="text-left px-5 py-3 font-semibold text-slate-600 hidden lg:table-cell">Source</th>
                <th className="text-left px-5 py-3 font-semibold text-slate-600">Stage</th>
                <th className="text-left px-5 py-3 font-semibold text-slate-600 hidden lg:table-cell">Added</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.map((lead) => (
                <tr key={lead.id} className="hover:bg-slate-50 transition-colors group">
                  <td className="px-5 py-4">
                    <p className="font-medium text-slate-800">
                      {lead.first_name} {lead.last_name}
                    </p>
                    {lead.city && (
                      <p className="text-xs text-slate-400">{lead.city}{lead.state ? `, ${lead.state}` : ''}</p>
                    )}
                  </td>
                  <td className="px-5 py-4 text-slate-600">{lead.business_name || '—'}</td>
                  <td className="px-5 py-4 text-slate-500 hidden md:table-cell">
                    <p>{lead.email || '—'}</p>
                    <p className="text-xs">{lead.phone || ''}</p>
                  </td>
                  <td className="px-5 py-4 text-slate-500 hidden lg:table-cell">
                    {SOURCE_LABELS[lead.source] || lead.source}
                  </td>
                  <td className="px-5 py-4">
                    <span className={`text-xs font-medium px-2.5 py-1 rounded-full capitalize ${STAGE_COLORS[lead.stage]}`}>
                      {lead.stage}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-slate-400 hidden lg:table-cell">
                    {new Date(lead.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-1 justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => openEdit(lead)}
                        className="text-xs text-indigo-600 hover:text-indigo-800 px-2 py-1 rounded hover:bg-indigo-50"
                      >
                        Edit
                      </button>
                      <Link
                        to={`/leads/${lead.id}`}
                        className="text-slate-400 hover:text-slate-700 p-1 rounded hover:bg-slate-100"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </Link>
                      <button
                        onClick={() => deleteLead(lead.id)}
                        className="text-slate-300 hover:text-red-500 p-1 rounded hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal */}
      {modalOpen && (
        <LeadModal
          lead={editLead}
          onClose={() => setModalOpen(false)}
          onSave={() => { setModalOpen(false); fetchLeads() }}
        />
      )}
    </div>
  )
}
