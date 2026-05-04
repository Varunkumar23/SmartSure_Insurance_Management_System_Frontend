import React, { useEffect, useState } from 'react'
import { policiesAPI } from '../../../services/api'
import { formatCurrency, getPolicyStatusBadge } from '../../../utils/helpers'
import { SkeletonTable } from '../../../components/common/Skeleton'
import EmptyState from '../../../components/common/EmptyState'
import Modal from '../../../components/common/Modal'
import { Link } from 'react-router-dom'
import { Shield, Plus, XCircle, Trash2 } from 'lucide-react'
import Spinner from '../../../components/common/Spinner'
import toast from 'react-hot-toast'

import { useAuth } from '../../../context/AuthContext'

export default function MyPoliciesPage() {
  const { isAuthReady, isAuthenticated } = useAuth()
  const [policies, setPolicies] = useState([])
  const [loading, setLoading]   = useState(true)
  const [cancelling, setCancelling] = useState(null)
  const [confirmCancel, setConfirmCancel] = useState(null) // policy to cancel
  const [deleting, setDeleting] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(null) // policy to delete

  useEffect(() => {
    if (!isAuthReady || !isAuthenticated) return
    setLoading(true)
    policiesAPI.getMyPolicies()
      .then((d) => {
        // d = UserPolicyResponse[] { policyId, policyName, premiumAmount, status }
        setPolicies(Array.isArray(d) ? d : [])
      })
      .catch(() => toast.error('Failed to load your policies'))
      .finally(() => setLoading(false))
  }, [isAuthReady, isAuthenticated])

  const handleCancel = async (userPolicyId) => {
    setCancelling(userPolicyId)
    try {
      await policiesAPI.cancel(userPolicyId)
      setPolicies((ps) =>
        ps.map((p) =>
          p.userPolicyId === userPolicyId
            ? { ...p, status: 'CANCELLED' }
            : p
        )
      )
      toast.success('Policy cancelled successfully.')
      setConfirmCancel(null)
    } catch (err) {
      toast.error(err.message || 'Cancellation failed')
    } finally {
      setCancelling(null)
    }
  }

  const handleDelete = async (userPolicyId) => {
    setDeleting(userPolicyId)
    try {
      await policiesAPI.deleteUserPolicy(userPolicyId)
      setPolicies((ps) => ps.filter((p) => p.userPolicyId !== userPolicyId))
      toast.success('Policy removed from dashboard.')
      setConfirmDelete(null)
    } catch (err) {
      toast.error(err.message || 'Deletion failed')
    } finally {
      setDeleting(null)
    }
  }

  if (loading) return <SkeletonTable rows={5} />

  if (policies.length === 0) {
    return (
      <EmptyState
        icon={Shield}
        title="No policies yet"
        description="Browse available policies and purchase coverage to protect yourself."
        action={
          <Link to="/policies" className="btn-primary">
            <Plus size={16} /> Browse Policies
          </Link>
        }
      />
    )
  }

  return (
    <div className="space-y-4 animate-slide-up">
      <div className="flex items-center justify-between">
        <p className="text-slate-500 text-sm">
          {policies.length} polic{policies.length === 1 ? 'y' : 'ies'}
        </p>
        <Link to="/policies" className="btn-secondary text-sm py-2">
          <Plus size={15} /> Buy More
        </Link>
      </div>

      {/* Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {policies.map((p) => {
          const id = p.userPolicyId
          const badge = getPolicyStatusBadge(p.status)
          const isActive = String(p.status).toUpperCase() === 'ACTIVE'

          return (
            <div key={id} className="card-hover p-5">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-900/20 flex items-center justify-center">
                    <Shield size={18} className="text-brand-600" />
                  </div>
                  <div>
                    <div className="font-semibold text-slate-900 dark:text-white text-sm">
                      {p.policyName || `Insurance Policy`}
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5">
                      {p.providerName || "SmartSure Partner"}
                    </div>
                  </div>
                </div>
                <span className={badge.cls}>{badge.label}</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-4">
                <div className="bg-slate-50 dark:bg-slate-800/50 p-2 rounded-lg">
                  <div className="text-[10px] text-slate-400 uppercase font-bold">Premium</div>
                  <div className="text-xs font-bold text-slate-800 dark:text-slate-100">
                    {p.premiumAmount ? formatCurrency(p.premiumAmount) : '—'}
                  </div>
                </div>
                <div className="bg-slate-50 dark:bg-slate-800/50 p-2 rounded-lg">
                  <div className="text-[10px] text-slate-400 uppercase font-bold">Coverage</div>
                  <div className="text-xs font-bold text-slate-800 dark:text-slate-100">
                    {p.coverageAmount ? formatCurrency(p.coverageAmount) : '—'}
                  </div>
                </div>
                <div className="bg-slate-50 dark:bg-slate-800/50 p-2 rounded-lg">
                  <div className="text-[10px] text-slate-400 uppercase font-bold">Expires</div>
                  <div className="text-xs font-bold text-slate-800 dark:text-slate-100">
                    {p.expiryDate ? new Date(p.expiryDate).toLocaleDateString() : '—'}
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                {isActive && (
                  <>
                    <Link
                      to={`/my-policies/${id}`}
                      className="btn-secondary text-[10px] py-1.5 flex-1 justify-center"
                    >
                      View Details
                    </Link>
                    <Link
                      to="/claims"
                      className="btn-primary text-[10px] py-1.5 flex-1 justify-center"
                    >
                      File Claim
                    </Link>
                    <button
                      id={`cancel-policy-${id}`}
                      onClick={() => setConfirmCancel(p)}
                      className="btn-danger text-[10px] py-1.5 flex-1 justify-center"
                    >
                      Cancel
                    </button>
                  </>
                )}
                {p.status === 'CANCELLED' && (
                  <button
                    id={`delete-policy-${id}`}
                    onClick={() => setConfirmDelete(p)}
                    className="btn-danger text-[10px] py-1.5 flex-1 justify-center bg-red-600/10 text-red-600 hover:bg-red-600 hover:text-white border-red-600/20"
                  >
                    <Trash2 size={13} /> Delete
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Confirm cancel modal */}
      <Modal
        open={!!confirmCancel}
        onClose={() => setConfirmCancel(null)}
        title="Cancel Policy"
        size="sm"
      >
        {confirmCancel && (
          <div className="space-y-4">
            <p className="text-slate-600 dark:text-slate-300 text-sm">
              Are you sure you want to cancel{' '}
              <strong>{confirmCancel.policyName || `this insurance policy`}</strong>?
              This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setConfirmCancel(null)}
                className="btn-secondary flex-1 justify-center"
              >
                Keep Policy
              </button>
              <button
                id="confirm-cancel-policy"
                onClick={() => handleCancel(confirmCancel.userPolicyId)}
                disabled={!!cancelling}
                className="btn-danger flex-1 justify-center"
              >
                {cancelling ? <Spinner size="sm" /> : <XCircle size={15} />}
                Yes, Cancel
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Confirm delete modal */}
      <Modal
        open={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        title="Remove Policy"
        size="sm"
      >
        {confirmDelete && (
          <div className="space-y-4">
            <p className="text-slate-600 dark:text-slate-300 text-sm">
              Are you sure you want to remove{' '}
              <strong>{confirmDelete.policyName || `this policy`}</strong> from your dashboard?
              This will permanently delete the record.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setConfirmDelete(null)}
                className="btn-secondary flex-1 justify-center"
              >
                Keep
              </button>
              <button
                id="confirm-delete-policy"
                onClick={() => handleDelete(confirmDelete.userPolicyId)}
                disabled={!!deleting}
                className="btn-danger flex-1 justify-center"
              >
                {deleting ? <Spinner size="sm" /> : <Trash2 size={15} />}
                Yes, Remove
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
