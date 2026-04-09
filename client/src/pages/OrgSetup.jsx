import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import { TrendingUp, Building2, Users } from 'lucide-react'

export default function OrgSetup() {
  const { user, refetchOrg } = useAuth()
  const navigate = useNavigate()
  const [tab, setTab] = useState('create') // 'create' | 'join'
  const [orgName, setOrgName] = useState('')
  const [inviteCode, setInviteCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleCreate(e) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const { data: orgData, error: orgErr } = await supabase
      .from('organizations')
      .insert({ name: orgName.trim() })
      .select()
      .single()

    if (orgErr) {
      setError(orgErr.message)
      setLoading(false)
      return
    }

    const { error: memberErr } = await supabase
      .from('org_members')
      .insert({ user_id: user.id, org_id: orgData.id, role: 'admin' })

    if (memberErr) {
      setError(memberErr.message)
      setLoading(false)
      return
    }

    await refetchOrg()
    navigate('/dashboard')
  }

  async function handleJoin(e) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const { data: orgData, error: orgErr } = await supabase
      .from('organizations')
      .select('id')
      .eq('invite_code', inviteCode.trim())
      .single()

    if (orgErr || !orgData) {
      setError('Invalid invite code. Please check with your admin.')
      setLoading(false)
      return
    }

    const { error: memberErr } = await supabase
      .from('org_members')
      .insert({ user_id: user.id, org_id: orgData.id, role: 'member' })

    if (memberErr) {
      setError(memberErr.message)
      setLoading(false)
      return
    }

    await refetchOrg()
    navigate('/dashboard')
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 bg-indigo-900 text-white px-4 py-2 rounded-xl mb-4">
            <TrendingUp className="w-5 h-5 text-indigo-300" />
            <span className="font-bold">LeadTrack</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-800">One last step!</h1>
          <p className="text-slate-500 text-sm mt-1">Set up your business workspace</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
          {/* Tab Toggle */}
          <div className="flex bg-slate-100 rounded-lg p-1 mb-6">
            <button
              type="button"
              onClick={() => { setTab('create'); setError('') }}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-md text-sm font-medium transition-colors ${
                tab === 'create' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              New Business
            </button>
            <button
              type="button"
              onClick={() => { setTab('join'); setError('') }}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-md text-sm font-medium transition-colors ${
                tab === 'join' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              Join a Team
            </button>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg mb-4">
              {error}
            </div>
          )}

          {tab === 'create' ? (
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Business Name</label>
                <input
                  type="text"
                  required
                  value={orgName}
                  onChange={(e) => setOrgName(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="Santos Catering"
                  autoFocus
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white py-2.5 rounded-lg text-sm font-medium transition-colors"
              >
                {loading ? 'Setting up...' : 'Create My Workspace'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleJoin} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Invite Code</label>
                <input
                  type="text"
                  required
                  value={inviteCode}
                  onChange={(e) => setInviteCode(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="Paste the code your admin shared"
                  autoFocus
                />
                <p className="text-xs text-slate-400 mt-1">
                  Ask your team admin for the invite code from their sidebar.
                </p>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white py-2.5 rounded-lg text-sm font-medium transition-colors"
              >
                {loading ? 'Joining...' : 'Join Workspace'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
