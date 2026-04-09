import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import LeadModal from '../components/LeadModal'
import ActivityModal from '../components/ActivityModal'
import {
  ArrowLeft,
  Edit,
  PhoneCall,
  Mail,
  CalendarCheck,
  FileText,
  Clock,
  Building2,
  MapPin,
  Tag,
  CheckSquare,
  Square,
  Plus,
  Trash2,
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
  call: { icon: PhoneCall, color: 'text-blue-500 bg-blue-50' },
  email: { icon: Mail, color: 'text-indigo-500 bg-indigo-50' },
  meeting: { icon: CalendarCheck, color: 'text-green-500 bg-green-50' },
  note: { icon: FileText, color: 'text-slate-500 bg-slate-100' },
  followup: { icon: Clock, color: 'text-yellow-500 bg-yellow-50' },
}

export default function LeadDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { org } = useAuth()
  const [lead, setLead] = useState(null)
  const [activities, setActivities] = useState([])
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [editOpen, setEditOpen] = useState(false)
  const [activityOpen, setActivityOpen] = useState(false)
  const [newTask, setNewTask] = useState('')
  const [newTaskDue, setNewTaskDue] = useState('')

  useEffect(() => {
    fetchAll()
  }, [id])

  async function fetchAll() {
    setLoading(true)
    const [leadRes, actRes, taskRes] = await Promise.all([
      supabase.from('leads').select('*').eq('id', id).single(),
      supabase.from('activities').select('*').eq('lead_id', id).order('created_at', { ascending: false }),
      supabase.from('tasks').select('*').eq('lead_id', id).order('due_date', { ascending: true }),
    ])
    setLead(leadRes.data)
    setActivities(actRes.data || [])
    setTasks(taskRes.data || [])
    setLoading(false)
  }

  async function addTask() {
    if (!newTask.trim()) return
    const { data } = await supabase.from('tasks').insert({
      lead_id: id,
      org_id: org.id,
      title: newTask.trim(),
      due_date: newTaskDue || null,
    }).select().single()
    if (data) setTasks((prev) => [...prev, data])
    setNewTask('')
    setNewTaskDue('')
  }

  async function toggleTask(task) {
    const updated = {
      completed: !task.completed,
      completed_at: !task.completed ? new Date().toISOString() : null,
    }
    await supabase.from('tasks').update(updated).eq('id', task.id)
    setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, ...updated } : t)))
  }

  async function deleteTask(taskId) {
    await supabase.from('tasks').delete().eq('id', taskId)
    setTasks((prev) => prev.filter((t) => t.id !== taskId))
  }

  async function deleteActivity(actId) {
    await supabase.from('activities').delete().eq('id', actId)
    setActivities((prev) => prev.filter((a) => a.id !== actId))
  }

  if (loading) return <div className="p-8 text-slate-400">Loading...</div>
  if (!lead) return <div className="p-8 text-slate-400">Lead not found. <Link to="/leads" className="text-indigo-600 hover:underline">Go back</Link></div>

  const pendingTasks = tasks.filter((t) => !t.completed)
  const completedTasks = tasks.filter((t) => t.completed)

  return (
    <div className="p-8 max-w-5xl mx-auto">
      {/* Back */}
      <button
        onClick={() => navigate('/leads')}
        className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Leads
      </button>

      {/* Lead Header */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 mb-6">
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-2xl font-bold text-slate-800">
                {lead.first_name} {lead.last_name}
              </h1>
              <span className={`text-xs font-medium px-2.5 py-1 rounded-full capitalize ${STAGE_COLORS[lead.stage]}`}>
                {lead.stage}
              </span>
            </div>
            {lead.business_name && (
              <p className="text-slate-500 flex items-center gap-1.5">
                <Building2 className="w-4 h-4" />
                {lead.business_name}
              </p>
            )}
          </div>
          <button
            onClick={() => setEditOpen(true)}
            className="flex items-center gap-2 border border-slate-200 hover:border-indigo-300 hover:text-indigo-600 text-slate-600 px-3 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            <Edit className="w-4 h-4" />
            Edit Lead
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          {lead.email && (
            <div>
              <p className="text-slate-400 text-xs font-medium uppercase tracking-wide mb-1">Email</p>
              <p className="text-slate-700">{lead.email}</p>
            </div>
          )}
          {lead.phone && (
            <div>
              <p className="text-slate-400 text-xs font-medium uppercase tracking-wide mb-1">Phone</p>
              <p className="text-slate-700">{lead.phone}</p>
            </div>
          )}
          {(lead.city || lead.state) && (
            <div>
              <p className="text-slate-400 text-xs font-medium uppercase tracking-wide mb-1">Location</p>
              <p className="text-slate-700 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                {[lead.city, lead.state].filter(Boolean).join(', ')}
              </p>
            </div>
          )}
          {lead.source && (
            <div>
              <p className="text-slate-400 text-xs font-medium uppercase tracking-wide mb-1">Source</p>
              <p className="text-slate-700 flex items-center gap-1 capitalize">
                <Tag className="w-3.5 h-3.5 text-slate-400" />
                {lead.source.replace('_', ' ')}
              </p>
            </div>
          )}
        </div>

        {lead.notes && (
          <div className="mt-4 pt-4 border-t border-slate-100">
            <p className="text-slate-400 text-xs font-medium uppercase tracking-wide mb-1">Notes</p>
            <p className="text-slate-700 text-sm whitespace-pre-line">{lead.notes}</p>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Activity Timeline */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-800">Activity Log</h2>
            <button
              onClick={() => setActivityOpen(true)}
              className="flex items-center gap-1.5 text-sm bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-lg font-medium transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Log Activity
            </button>
          </div>

          {activities.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-100 p-8 text-center text-slate-400">
              <p className="text-sm">No activities logged yet.</p>
              <p className="text-xs mt-1">Log your first call, email, or meeting above.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {activities.map((activity) => {
                const config = ACTIVITY_ICONS[activity.type] || ACTIVITY_ICONS.note
                const Icon = config.icon
                return (
                  <div key={activity.id} className="bg-white rounded-xl border border-slate-100 p-4 flex gap-3 group">
                    <div className={`p-2 rounded-lg flex-shrink-0 h-fit ${config.color}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-semibold text-slate-500 capitalize">{activity.type}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-slate-400">
                            {new Date(activity.created_at).toLocaleDateString()} {new Date(activity.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          <button
                            onClick={() => deleteActivity(activity.id)}
                            className="opacity-0 group-hover:opacity-100 text-slate-300 hover:text-red-500 transition-all"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <p className="text-sm text-slate-700">{activity.description}</p>
                      {activity.outcome && (
                        <p className="text-xs text-slate-500 mt-1 italic">Outcome: {activity.outcome}</p>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Tasks */}
        <div>
          <h2 className="font-semibold text-slate-800 mb-4">Follow-up Tasks</h2>
          <div className="bg-white rounded-xl border border-slate-100 p-4">
            {/* Add Task */}
            <div className="mb-4">
              <input
                type="text"
                placeholder="Add a task..."
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addTask()}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 mb-2"
              />
              <div className="flex gap-2">
                <input
                  type="date"
                  value={newTaskDue}
                  onChange={(e) => setNewTaskDue(e.target.value)}
                  className="flex-1 border border-slate-200 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  onClick={addTask}
                  disabled={!newTask.trim()}
                  className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white px-3 py-1.5 rounded-lg text-xs font-medium"
                >
                  Add
                </button>
              </div>
            </div>

            {/* Pending Tasks */}
            {pendingTasks.length === 0 && completedTasks.length === 0 && (
              <p className="text-xs text-slate-400 text-center py-2">No tasks yet</p>
            )}
            <div className="space-y-2">
              {pendingTasks.map((task) => (
                <div key={task.id} className="flex items-start gap-2 group">
                  <button onClick={() => toggleTask(task)} className="mt-0.5 text-slate-400 hover:text-indigo-600">
                    <Square className="w-4 h-4" />
                  </button>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-slate-700">{task.title}</p>
                    {task.due_date && (
                      <p className={`text-xs ${new Date(task.due_date) < new Date() ? 'text-red-500' : 'text-slate-400'}`}>
                        Due {new Date(task.due_date).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                  <button
                    onClick={() => deleteTask(task.id)}
                    className="opacity-0 group-hover:opacity-100 text-slate-300 hover:text-red-500"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            {/* Completed Tasks */}
            {completedTasks.length > 0 && (
              <div className="mt-4 pt-4 border-t border-slate-100">
                <p className="text-xs text-slate-400 font-medium mb-2">Completed</p>
                <div className="space-y-1.5">
                  {completedTasks.map((task) => (
                    <div key={task.id} className="flex items-center gap-2 group">
                      <button onClick={() => toggleTask(task)} className="text-green-500">
                        <CheckSquare className="w-4 h-4" />
                      </button>
                      <p className="text-sm text-slate-400 line-through flex-1">{task.title}</p>
                      <button
                        onClick={() => deleteTask(task.id)}
                        className="opacity-0 group-hover:opacity-100 text-slate-300 hover:text-red-500"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modals */}
      {editOpen && (
        <LeadModal
          lead={lead}
          onClose={() => setEditOpen(false)}
          onSave={() => { setEditOpen(false); fetchAll() }}
        />
      )}
      {activityOpen && (
        <ActivityModal
          leadId={id}
          onClose={() => setActivityOpen(false)}
          onSave={() => { setActivityOpen(false); fetchAll() }}
        />
      )}
    </div>
  )
}
