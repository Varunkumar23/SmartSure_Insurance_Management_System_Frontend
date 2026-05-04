import React, { useEffect, useState, useCallback } from 'react'
import { policiesAPI } from '../../services/api'
import { formatCurrency, getPolicyStatusBadge, truncate } from '../../utils/helpers'
import { SkeletonTable } from '../../components/common/Skeleton'
import Modal from '../../components/common/Modal'
import toast from 'react-hot-toast'
import Spinner from '../../components/common/Spinner'
import EmptyState from '../../components/common/EmptyState'
import { Shield, Search, Edit, Trash2, Plus } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

export default function ManagePolicies() {
  const { isAuthReady, isAuthenticated } = useAuth()
  const [policies, setPolicies] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  const [editPolicy, setEditPolicy] = useState(null)
  const [createPolicy, setCreatePolicy] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(null)
  const [saving, setSaving] = useState(false)
  const [editForm, setEditForm] = useState({})
  const [createForm, setCreateForm] = useState({
    policyName: '', description: '', premiumAmount: '', tenure: '',
    category: 'HEALTH', requiredDocuments: [],
    coverageAmount: '', providerName: '', claimLimit: '', waitingPeriod: '',
    features: '', isRecommended: false
  })

  const loadPolicies = useCallback(async () => {
    if (!isAuthReady || !isAuthenticated) return
    setLoading(true)
    try {
      const res = await policiesAPI.getAll({ search: search || undefined })
      // res is now a simple array because of my API unwrap interceptor or the direct return
      setPolicies(Array.isArray(res) ? res : [])
    } catch (err) {
      toast.error('Failed to load policies')
    } finally {
      setLoading(false)
    }
  }, [isAuthReady, isAuthenticated, search])

  useEffect(() => {
    loadPolicies()
  }, [loadPolicies])

  const handleCreatePolicy = async () => {
    if (!createForm.policyName.trim()) { toast.error('Policy name is required'); return }
    if (!createForm.premiumAmount || Number(createForm.premiumAmount) <= 0) {
      toast.error('Enter a valid premium amount')
      return
    }
    setSaving(true)
    try {
      const newPolicy = await policiesAPI.adminCreate({
        ...createForm,
        policyName:    createForm.policyName.trim(),
        description:   createForm.description.trim(),
        premiumAmount: Number(createForm.premiumAmount),
        tenure:        Number(createForm.tenure) || 12,
        coverageAmount: Number(createForm.coverageAmount),
        claimLimit:    Number(createForm.claimLimit),
        waitingPeriod: Number(createForm.waitingPeriod)
      })
      setPolicies((ps) => [newPolicy, ...ps])
      toast.success('Policy created successfully!')
      setCreatePolicy(false)
      setCreateForm({ 
        policyName: '', description: '', premiumAmount: '', tenure: '',
        category: 'HEALTH', requiredDocuments: [],
        coverageAmount: '', providerName: '', claimLimit: '', waitingPeriod: '',
        features: '', isRecommended: false
      })
    } catch (err) {
      toast.error(err.message || 'Failed to create policy')
    } finally {
      setSaving(false)
    }
  }

  const handleDeletePolicy = async (id) => {
    setDeletingId(id)
    try {
      await policiesAPI.adminDelete(id)
      setPolicies((ps) => ps.filter((p) => p.id !== id))
      toast.success('Policy deleted')
      setConfirmDelete(null)
    } catch (err) {
      toast.error(err.message || 'Delete failed')
    } finally {
      setDeletingId(null)
    }
  }

  const handleSavePolicy = async () => {
    setSaving(true)
    try {
      const id = editPolicy.id
      await policiesAPI.adminUpdate(id, {
        ...editForm,
        premiumAmount: Number(editForm.premiumAmount),
        tenure:        Number(editForm.tenure),
        coverageAmount: Number(editForm.coverageAmount),
        claimLimit:    Number(editForm.claimLimit),
        waitingPeriod: Number(editForm.waitingPeriod)
      })
      setPolicies((ps) =>
        ps.map((p) =>
          p.id === id ? { ...p, ...editForm, premiumAmount: Number(editForm.premiumAmount) } : p
        )
      )
      toast.success('Policy updated')
      setEditPolicy(null)
    } catch (err) {
      toast.error(err.message || 'Update failed')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-5 animate-slide-up">
      <div className="card overflow-hidden">
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-medium text-slate-800 dark:text-slate-200">
            <Shield size={18} className="text-brand-600" />
            Manage Policies
          </div>
          <div className="flex-1 flex justify-end items-center gap-3">
            <div className="relative max-w-sm flex-1">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                id="admin-search-policies"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search policies..."
                className="input pl-9 py-2 text-sm"
              />
            </div>
            <button
              id="admin-create-policy-btn"
              onClick={() => setCreatePolicy(true)}
              className="btn-primary text-sm py-2"
            >
              <Plus size={15} /> New Policy
            </button>
          </div>
        </div>

        {loading ? (
          <div className="p-4"><SkeletonTable rows={6} /></div>
        ) : (
          <div className="overflow-x-auto">
            {policies.length === 0 ? (
              <EmptyState title="No policies found" />
            ) : (
              <table className="w-full">
                <thead className="bg-slate-50 dark:bg-slate-800/50">
                  <tr>
                    <th className="table-th text-xs text-left px-5">Policy Details</th>
                    <th className="table-th text-xs text-left">Category</th>
                    <th className="table-th text-xs text-left">Premium</th>
                    <th className="table-th text-xs text-left">Status</th>
                    <th className="table-th text-xs text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {policies.map((p, index) => {
                    const badge = getPolicyStatusBadge(p.status)
                    return (
                      <tr key={`${p.id}-${index}`} className="table-row">
                        <td className="table-td px-5">
                          <div className="font-medium text-sm">
                            {p.policyName || `#${p.id}`}
                          </div>
                          <div className="text-xs text-slate-400 mt-0.5">
                            {p.tenure} mo • Coverage: {formatCurrency(p.coverageAmount || 0)}
                          </div>
                        </td>
                        <td className="table-td text-[10px] font-bold text-slate-500">
                          {p.category}
                        </td>
                        <td className="table-td font-mono text-sm">
                          {p.premiumAmount ? formatCurrency(p.premiumAmount) : '—'}
                        </td>
                        <td className="table-td">
                          <span className={badge.cls}>{badge.label}</span>
                        </td>
                        <td className="table-td text-center">
                          <div className="flex justify-center gap-1.5">
                            <button
                              id={`edit-policy-${p.id}`}
                              onClick={() => {
                                setEditPolicy(p)
                                setEditForm({
                                  policyName:    p.policyName || '',
                                  premiumAmount: p.premiumAmount || '',
                                  tenure:        p.tenure || '',
                                  description:   p.description || '',
                                  category:      p.category || 'HEALTH',
                                  requiredDocuments: p.requiredDocuments || [],
                                  coverageAmount: p.coverageAmount || '',
                                  providerName:  p.providerName || '',
                                  claimLimit:    p.claimLimit || '',
                                  waitingPeriod: p.waitingPeriod || '',
                                  features:      p.features || '',
                                  isRecommended: p.isRecommended || false
                                })
                              }}
                              className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors text-slate-400 hover:text-brand-600"
                              title="Edit"
                            >
                              <Edit size={15} />
                            </button>
                            <button
                              id={`delete-policy-${p.id}`}
                              onClick={() => setConfirmDelete(p)}
                              disabled={deletingId === p.id}
                              className="p-1.5 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors text-slate-400 hover:text-red-500"
                              title="Delete"
                            >
                              {deletingId === p.id
                                ? <Spinner size="sm" className="text-red-400" />
                                : <Trash2 size={15} />
                              }
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>

      <Modal open={createPolicy} onClose={() => setCreatePolicy(false)} title="Create New Policy" size="md">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Policy Name *</label>
              <input
                id="create-policy-name"
                value={createForm.policyName}
                onChange={(e) => setCreateForm((f) => ({ ...f, policyName: e.target.value }))}
                placeholder="e.g. Health Shield Plus"
                className="input text-sm"
              />
            </div>
            <div>
              <label className="label">Category *</label>
              <select
                value={createForm.category}
                onChange={(e) => setCreateForm((f) => ({ ...f, category: e.target.value }))}
                className="input text-sm"
              >
                <option value="HEALTH">Health</option>
                <option value="LIFE">Life</option>
                <option value="MOTOR">Motor</option>
                <option value="HOME">Home</option>
                <option value="TRAVEL">Travel</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
            <div>
              <label className="label">Provider Name</label>
              <input
                id="create-policy-provider"
                value={createForm.providerName}
                onChange={(e) => setCreateForm((f) => ({ ...f, providerName: e.target.value }))}
                placeholder="e.g. Star Health"
                className="input text-sm"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Coverage Amount (₹)</label>
              <input
                id="create-policy-coverage"
                type="number"
                value={createForm.coverageAmount}
                onChange={(e) => setCreateForm((f) => ({ ...f, coverageAmount: e.target.value }))}
                placeholder="e.g. 500000"
                className="input text-sm"
              />
            </div>
            <div>
              <label className="label">Claim Limit (₹)</label>
              <input
                id="create-policy-claim-limit"
                type="number"
                value={createForm.claimLimit}
                onChange={(e) => setCreateForm((f) => ({ ...f, claimLimit: e.target.value }))}
                placeholder="e.g. 100000"
                className="input text-sm"
              />
            </div>
          </div>
          <div>
            <label className="label">Description</label>
            <textarea
              id="create-policy-desc"
              value={createForm.description}
              onChange={(e) => setCreateForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="Describe coverage, benefits, and eligibility…"
              rows={3}
              className="input resize-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Premium Amount (₹) *</label>
              <input
                id="create-policy-premium"
                type="number" min="0" step="0.01"
                value={createForm.premiumAmount}
                onChange={(e) => setCreateForm((f) => ({ ...f, premiumAmount: e.target.value }))}
                placeholder="e.g. 5000"
                className="input"
              />
            </div>
            <div>
              <label className="label">Tenure (months)</label>
              <input
                id="create-policy-tenure"
                type="number" min="1"
                value={createForm.tenure}
                onChange={(e) => setCreateForm((f) => ({ ...f, tenure: e.target.value }))}
                placeholder="e.g. 12"
                className="input"
              />
            </div>
            <div>
              <label className="label">Waiting Period (days)</label>
              <input
                id="create-policy-waiting"
                type="number" min="0"
                value={createForm.waitingPeriod}
                onChange={(e) => setCreateForm((f) => ({ ...f, waitingPeriod: e.target.value }))}
                placeholder="e.g. 30"
                className="input"
              />
            </div>
          </div>
          <div>
            <label className="label">Features (comma separated)</label>
            <input
              id="create-policy-features"
              value={createForm.features}
              onChange={(e) => setCreateForm((f) => ({ ...f, features: e.target.value }))}
              placeholder="e.g. Cashless hospitalization, Free health checkup"
              className="input text-sm"
            />
          </div>
          <div className="flex items-center gap-2">
            <input 
              type="checkbox" 
              id="create-policy-recommended"
              checked={createForm.isRecommended}
              onChange={(e) => setCreateForm(f => ({ ...f, isRecommended: e.target.checked }))}
              className="w-4 h-4 rounded text-brand-600 focus:ring-brand-500 border-slate-300"
            />
            <label htmlFor="create-policy-recommended" className="text-sm text-slate-600 dark:text-slate-400">Mark as Recommended</label>
          </div>
          <div>
            <label className="label text-xs uppercase tracking-wider text-slate-400">Required Documents</label>
            <div className="space-y-2 mt-1">
              {createForm.requiredDocuments.map((doc, i) => (
                <div key={i} className="flex gap-2">
                  <input 
                    className="input py-1 text-sm flex-1" 
                    value={doc} 
                    onChange={(e) => {
                      const docs = [...createForm.requiredDocuments];
                      docs[i] = e.target.value;
                      setCreateForm(f => ({ ...f, requiredDocuments: docs }));
                    }}
                  />
                  <button onClick={() => {
                    setCreateForm(f => ({ ...f, requiredDocuments: f.requiredDocuments.filter((_, idx) => idx !== i) }));
                  }} className="text-red-500 p-1"><Trash2 size={14}/></button>
                </div>
              ))}
              <button 
                onClick={() => setCreateForm(f => ({ ...f, requiredDocuments: [...f.requiredDocuments, ''] }))}
                className="text-xs text-brand-600 font-medium hover:underline flex items-center gap-1"
              >
                <Plus size={12}/> Add Document
              </button>
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button onClick={() => setCreatePolicy(false)} className="btn-secondary flex-1 justify-center">
              Cancel
            </button>
            <button
              id="create-policy-submit"
              onClick={handleCreatePolicy}
              disabled={saving}
              className="btn-primary flex-1 justify-center"
            >
              {saving ? <Spinner size="sm" /> : <Plus size={15} />}
              {saving ? 'Creating…' : 'Create Policy'}
            </button>
          </div>
        </div>
      </Modal>

      <Modal open={!!editPolicy} onClose={() => setEditPolicy(null)} title="Edit Policy" size="md">
        {editPolicy && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Policy Name</label>
                <input
                  id="edit-policy-name"
                  value={editForm.policyName}
                  onChange={(e) => setEditForm((f) => ({ ...f, policyName: e.target.value }))}
                  className="input text-sm"
                />
              </div>
              <div>
                <label className="label">Category</label>
                <select
                  value={editForm.category}
                  onChange={(e) => setEditForm((f) => ({ ...f, category: e.target.value }))}
                  className="input text-sm"
                >
                  <option value="HEALTH">Health</option>
                  <option value="LIFE">Life</option>
                  <option value="MOTOR">Motor</option>
                  <option value="HOME">Home</option>
                  <option value="TRAVEL">Travel</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>
              <div>
                <label className="label">Provider Name</label>
                <input
                  id="edit-policy-provider"
                  value={editForm.providerName}
                  onChange={(e) => setEditForm((f) => ({ ...f, providerName: e.target.value }))}
                  className="input text-sm"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Coverage Amount (₹)</label>
                <input
                  id="edit-policy-coverage"
                  type="number"
                  value={editForm.coverageAmount}
                  onChange={(e) => setEditForm((f) => ({ ...f, coverageAmount: e.target.value }))}
                  className="input text-sm"
                />
              </div>
              <div>
                <label className="label">Claim Limit (₹)</label>
                <input
                  id="edit-policy-claim-limit"
                  type="number"
                  value={editForm.claimLimit}
                  onChange={(e) => setEditForm((f) => ({ ...f, claimLimit: e.target.value }))}
                  className="input text-sm"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Premium (₹)</label>
                <input
                  id="edit-policy-premium"
                  type="number"
                  value={editForm.premiumAmount}
                  onChange={(e) => setEditForm((f) => ({ ...f, premiumAmount: e.target.value }))}
                  className="input"
                />
              </div>
              <div>
                <label className="label">Tenure (months)</label>
                <input
                  id="edit-policy-tenure"
                  type="number"
                  value={editForm.tenure}
                  onChange={(e) => setEditForm((f) => ({ ...f, tenure: e.target.value }))}
                  className="input"
                />
              </div>
              <div>
                <label className="label">Waiting Period (days)</label>
                <input
                  id="edit-policy-waiting"
                  type="number"
                  value={editForm.waitingPeriod}
                  onChange={(e) => setEditForm((f) => ({ ...f, waitingPeriod: e.target.value }))}
                  className="input"
                />
              </div>
            </div>
            <div>
              <label className="label">Features (comma separated)</label>
              <input
                id="edit-policy-features"
                value={editForm.features}
                onChange={(e) => setEditForm((f) => ({ ...f, features: e.target.value }))}
                className="input text-sm"
              />
            </div>
            <div className="flex items-center gap-2">
              <input 
                type="checkbox" 
                id="edit-policy-recommended"
                checked={editForm.isRecommended}
                onChange={(e) => setEditForm(f => ({ ...f, isRecommended: e.target.checked }))}
                className="w-4 h-4 rounded text-brand-600 focus:ring-brand-500 border-slate-300"
              />
              <label htmlFor="edit-policy-recommended" className="text-sm text-slate-600 dark:text-slate-400">Mark as Recommended</label>
            </div>
            <div>
              <label className="label">Description</label>
              <textarea
                id="edit-policy-desc"
                value={editForm.description}
                onChange={(e) => setEditForm((f) => ({ ...f, description: e.target.value }))}
                rows={2}
                className="input resize-none text-sm"
              />
            </div>
            <div>
              <label className="label text-xs uppercase tracking-wider text-slate-400">Required Documents</label>
              <div className="space-y-2 mt-1">
                {(editForm.requiredDocuments || []).map((doc, i) => (
                  <div key={i} className="flex gap-2">
                    <input 
                      className="input py-1 text-sm flex-1" 
                      value={doc} 
                      onChange={(e) => {
                        const docs = [...editForm.requiredDocuments];
                        docs[i] = e.target.value;
                        setEditForm(f => ({ ...f, requiredDocuments: docs }));
                      }}
                    />
                    <button onClick={() => {
                      setEditForm(f => ({ ...f, requiredDocuments: f.requiredDocuments.filter((_, idx) => idx !== i) }));
                    }} className="text-red-500 p-1"><Trash2 size={14}/></button>
                  </div>
                ))}
                <button 
                  onClick={() => setEditForm(f => ({ ...f, requiredDocuments: [...(editForm.requiredDocuments || []), ''] }))}
                  className="text-xs text-brand-600 font-medium hover:underline flex items-center gap-1"
                >
                  <Plus size={12}/> Add Document
                </button>
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={() => setEditPolicy(null)} className="btn-secondary flex-1 justify-center">
                Cancel
              </button>
              <button
                id="edit-policy-save"
                onClick={handleSavePolicy}
                disabled={saving}
                className="btn-primary flex-1 justify-center"
              >
                {saving ? <Spinner size="sm" /> : null}
                {saving ? 'Saving…' : 'Save Changes'}
              </button>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={!!confirmDelete} onClose={() => setConfirmDelete(null)} title="Delete Policy" size="sm">
        {confirmDelete && (
          <div className="space-y-4">
            <p className="text-slate-600 dark:text-slate-300 text-sm">
              Are you sure you want to delete policy <strong>{confirmDelete.policyName || `#${confirmDelete.id}`}</strong> permanently? This action cannot be undone.
            </p>
            <div className="flex gap-3 pt-2">
              <button onClick={() => setConfirmDelete(null)} className="btn-secondary flex-1 justify-center">
                Cancel
              </button>
              <button
                id="confirm-delete-policy"
                onClick={() => handleDeletePolicy(confirmDelete.id)}
                disabled={!!deletingId}
                className="btn-danger flex-1 justify-center"
              >
                {deletingId ? <Spinner size="sm" /> : <Trash2 size={15} />}
                {deletingId ? 'Deleting…' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
