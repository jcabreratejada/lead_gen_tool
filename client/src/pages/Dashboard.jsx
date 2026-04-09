import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import {
  Users,
  Trophy,
  Clock,
  PhoneCall,
  Mail,
  CalendarCheck,
  FileText,
  TrendingUp,
} from 'lucide-react'

const STAGE_COLORS = {
  new: 'bg-slate-100 text-slate-700',
  contacted: 'bg-blue-100 text-blue-700',
  qualified: 'bg-yellow-100 text-yellow-700',
  proposal: 'bg-purple-100 text-purple-700',
  won: 'bg-green-100 text-green-700',
  lost: 'bg-red-100 text-red-700',
}

const ACTIVITY_ICONS = {
  call: PhoneCall,
  email: Mail,
  meeting: CalendarCheck,
  note: FileText,
  followup: Clock,
}

export default function Dashboard() {
  const [stats, setStats] = useState({ total: 0, won: 0, inProgress: 0, newLeads: 0 })
  const [stageBreakdown, setStageBreakdown] = useState([])
  const [recentActivities, setRecentActivities] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  async function fetchData() {
    setLoading(true)
    const [leadsRes, activitiesRes] = await Promise.all([
      supabase.from('leads').select('id, first_name, last_name, business_name, stage'),
      supabase
        .from('activities')
        .select('*, leads(first_name, last_name, business_name)')
        .order('created_at', { ascending: false })
        .limit(8),
    ])

    if (leadsRes.data) {
      const leads = leadsRes.data
      const stageCounts = leads.reduce((acc, l) => {
        acc[l.stage] = (acc[l.stage] || 0) + 1
        return acc
      }, {})

      setStats({
        total: leads.length,
        won: stageCounts.won || 0,
        inProgress: (stageCounts.contacted || 0) + (stageCounts.qualified || 0) + (stageCounts.proposal || 0),
        newLeads: stageCounts.new || 0,
      })

      const stageOrder = ['new', 'contacted', 'qualified', 'proposal', 'won', 'lost']
      setStageBreakdown(
        stageOrder.map((stage) => ({ stage, count: stageCounts[stage] || 0 }))
      )
    }

    if (activitiesRes.data) {
      setRecentActivities(activitiesRes.data)
    }

    setLoading(false)
  }

  const statCards = [
    { label: 'Total Leads', value: stats.total, icon: Users, color: 'text-indigo-600', bg: 'bg-indigo-50' },
    { label: 'Won', value: stats.won, icon: Trophy, color: 'text-green-600', bg: 'bg-green-50' },
    { label: 'In Progress', value: stats.inProgress, icon: TrendingUp, color: 'text-yellow-600', bg: 'bg-yellow-50' },
    { label: 'New Leads', value: stats.newLeads, icon: Clock, color: 'text-blue-600', bg: 'bg-blue-50' },
  ]

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
        <p className="text-slate-500 text-sm mt-1">Your pipeline at a glance</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
        {statCards.map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
            <div className="flex items-center justify-between mb-3">
              <p className="text-slate-500 text-sm font-medium">{label}</p>
              <div className={`${bg} p-2 rounded-lg`}>
                <Icon className={`w-4 h-4 ${color}`} />
              </div>
            </div>
            <p className="text-3xl font-bold text-slate-800">
              {loading ? '—' : value}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Pipeline Breakdown */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
          <h2 className="font-semibold text-slate-800 mb-4">Pipeline Breakdown</h2>
          {loading ? (
            <p className="text-slate-400 text-sm">Loading...</p>
          ) : (
            <div className="space-y-3">
              {stageBreakdown.map(({ stage, count }) => (
                <div key={stage} className="flex items-center gap-3">
                  <span className={`text-xs font-medium px-2.5 py-1 rounded-full capitalize w-24 text-center ${STAGE_COLORS[stage]}`}>
                    {stage}
                  </span>
                  <div className="flex-1 bg-slate-100 rounded-full h-2">
                    <div
                      className="bg-indigo-500 h-2 rounded-full transition-all"
                      style={{ width: stats.total ? `${(count / stats.total) * 100}%` : '0%' }}
                    />
                  </div>
                  <span className="text-sm font-semibold text-slate-600 w-6 text-right">{count}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
          <h2 className="font-semibold text-slate-800 mb-4">Recent Activity</h2>
          {loading ? (
            <p className="text-slate-400 text-sm">Loading...</p>
          ) : recentActivities.length === 0 ? (
            <p className="text-slate-400 text-sm">No activity logged yet.</p>
          ) : (
            <div className="space-y-3">
              {recentActivities.map((activity) => {
                const Icon = ACTIVITY_ICONS[activity.type] || FileText
                const lead = activity.leads
                return (
                  <div key={activity.id} className="flex items-start gap-3">
                    <div className="bg-indigo-50 p-1.5 rounded-lg mt-0.5">
                      <Icon className="w-3.5 h-3.5 text-indigo-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-slate-700 truncate">
                        <span className="font-medium">{activity.type}</span>
                        {lead && (
                          <span className="text-slate-500">
                            {' '}— {lead.first_name} {lead.last_name}
                            {lead.business_name ? ` (${lead.business_name})` : ''}
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-slate-400 truncate">{activity.description}</p>
                    </div>
                    <p className="text-xs text-slate-400 whitespace-nowrap">
                      {new Date(activity.created_at).toLocaleDateString()}
                    </p>
                  </div>
                )
              })}
            </div>
          )}
          <Link to="/leads" className="mt-4 block text-xs text-indigo-600 hover:underline">
            View all leads →
          </Link>
        </div>
      </div>
    </div>
  )
}
