import React, { useEffect, useState, useRef } from 'react'
import { claimsAPI, policiesAPI } from '../../../services/api'
import { useAuth } from '../../../context/AuthContext'
import { formatDatetime, getClaimStatusBadge } from '../../../utils/helpers'
import { SkeletonTable } from '../../../components/common/Skeleton'
import EmptyState from '../../../components/common/EmptyState'
import Modal from '../../../components/common/Modal'
import toast from 'react-hot-toast'
import Spinner from '../../../components/common/Spinner'
import {
  FileText, Upload, Eye, CheckCircle, XCircle,
  File, X, ChevronRight, Send, AlertCircle,
} from 'lucide-react'

// ── Claim progress timeline ──────────────────────────────
const STEPS = ['DRAFT', 'SUBMITTED', 'UNDER_REVIEW', 'APPROVED']

function ClaimTimeline({ status }) {
  const upper = String(status || '').toUpperCase()
  const isRejected = upper === 'REJECTED'
  const isClosed   = upper === 'CLOSED'
  const current    = isRejected || isClosed
    ? STEPS.length - 1
    : STEPS.indexOf(upper)

  return (
    <div className="flex items-center w-full">
      {STEPS.map((s, i) => {
        const done   = i < current || (!isRejected && upper === s)
        const active = upper === s
        const label  = s === 'UNDER_REVIEW' ? 'Review' : s.charAt(0) + s.slice(1).toLowerCase()

        return (
          <React.Fragment key={s}>
            <div className="flex flex-col items-center shrink-0">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-colors ${
                isRejected && i === STEPS.length - 1
                  ? 'bg-red-500 border-red-500 text-white'
                  : done || active
                    ? 'bg-brand-600 border-brand-600 text-white'
                    : 'border-slate-300 dark:border-slate-600 text-slate-400'
              }`}>
                {isRejected && i === STEPS.length - 1
                  ? <XCircle size={13} />
                  : done
                    ? <CheckCircle size={13} />
                    : i + 1
                }
              </div>
              <span className="text-[10px] text-slate-400 mt-1 whitespace-nowrap">{label}</span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`h-0.5 flex-1 mx-1 rounded transition-colors ${
                done ? 'bg-brand-600' : 'bg-slate-200 dark:bg-slate-700'
              }`} />
            )}
          </React.Fragment>
        )
      })}
    </div>
  )
}

// ── New Claim Multi-Step Modal ────────────────────────────
function NewClaimModal({ open, onClose, myPolicies, onClaimCreated }) {
  const [step, setStep] = useState(1)   // 1 = details, 2 = upload doc, 3 = done
  const [draft, setDraft] = useState(null)  // ClaimResponse after create
  const [form, setForm] = useState({ userPolicyId: '', description: '' })
  const [file, setFile] = useState(null)
  const [busy, setBusy] = useState(false)
  const fileRef = useRef()

  const resetAndClose = () => {
    setStep(1); setDraft(null)
    setForm({ userPolicyId: '', description: '' }); setFile(null)
    onClose()
  }

  // Step 1: Create draft claim
  const handleCreateDraft = async (e) => {
    e.preventDefault()
    if (!form.userPolicyId) { toast.error('Please select a policy'); return }
    if (!form.description.trim()) { toast.error('Please describe your claim'); return }
    setBusy(true)
    try {
      const claim = await claimsAPI.createDraft({
        userPolicyId: Number(form.userPolicyId),
        description: form.description.trim(),
      })
      // claim = ClaimResponse { id, userPolicyId, description, status }
      setDraft(claim)
      setStep(2)
      toast.success('Draft claim created!')
    } catch (err) {
      toast.error(err.message || 'Failed to create claim')
    } finally {
      setBusy(false)
    }
  }

  // Step 2: Upload document + submit claim
  const handleUploadAndSubmit = async (e) => {
    e.preventDefault()
    if (!file) { toast.error('Please select a document to upload'); return }
    setBusy(true)
    try {
      // Upload the document to the draft claim
      await claimsAPI.uploadDocument(draft.id, file)
      toast.success('Document uploaded!')

      // Submit the claim
      await claimsAPI.submitClaim(draft.id)
      toast.success('Claim submitted successfully!')

      setStep(3)
      onClaimCreated()
    } catch (err) {
      toast.error(err.message || 'Failed to submit claim')
    } finally {
      setBusy(false)
    }
  }

  // Step 2: Skip doc upload — just submit
  const handleSubmitWithoutDoc = async () => {
    setBusy(true)
    try {
      await claimsAPI.submitClaim(draft.id)
      toast.success('Claim submitted!')
      setStep(3)
      onClaimCreated()
    } catch (err) {
      toast.error(err.message || 'Submission failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal open={open} onClose={resetAndClose} title="New Claim" size="md">
      {/* Step indicator */}
      <div className="flex items-center gap-2 mb-6">
        {['Claim Details', 'Upload Document', 'Submitted'].map((label, i) => (
          <React.Fragment key={label}>
            <div className={`flex items-center gap-1.5 text-xs font-medium ${
              step > i + 1 ? 'text-emerald-600' : step === i + 1 ? 'text-brand-600' : 'text-slate-400'
            }`}>
              <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                step > i + 1
                  ? 'bg-emerald-100 text-emerald-700'
                  : step === i + 1
                    ? 'bg-brand-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
              }`}>
                {step > i + 1 ? '✓' : i + 1}
              </div>
              <span className="hidden sm:inline">{label}</span>
            </div>
            {i < 2 && <div className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />}
          </React.Fragment>
        ))}
      </div>

      {/* Step 1: Claim details */}
      {step === 1 && (
        <form onSubmit={handleCreateDraft} className="space-y-4">
          <div>
            <label className="label">Select Policy *</label>
            <select
              id="claim-policy-select"
              className="input"
              value={form.userPolicyId}
              onChange={(e) => setForm((f) => ({ ...f, userPolicyId: e.target.value }))}
            >
              <option value="">— Choose your policy —</option>
              {myPolicies.map((p, index) => (
                <option key={`${p.userPolicyId}-${index}`} value={p.userPolicyId}>
                  {p.policyName || `Policy Instance #${p.userPolicyId}`} (ID: {p.userPolicyId})
                </option>
              ))}
            </select>
            {myPolicies.length === 0 && (
              <p className="text-xs text-amber-600 mt-1 flex items-center gap-1">
                <AlertCircle size={12} /> You don't have any policies. Purchase one first.
              </p>
            )}
          </div>

          <div>
            <label className="label">Claim Description *</label>
            <textarea
              id="claim-description"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="Describe what happened and why you're filing this claim…"
              rows={4}
              className="input resize-none"
            />
          </div>

          <div className="flex gap-3">
            <button type="button" onClick={resetAndClose} className="btn-secondary flex-1 justify-center">
              Cancel
            </button>
            <button
              id="claim-create-draft"
              type="submit"
              disabled={busy || myPolicies.length === 0}
              className="btn-primary flex-1 justify-center"
            >
              {busy ? <Spinner size="sm" /> : <ChevronRight size={16} />}
              {busy ? 'Creating…' : 'Next: Upload Document'}
            </button>
          </div>
        </form>
      )}

      {/* Step 2: Upload document */}
      {step === 2 && draft && (
        <div className="space-y-4">
          <div className="bg-brand-50 dark:bg-brand-900/20 rounded-xl p-3">
            <p className="text-xs text-brand-700 dark:text-brand-400 font-medium">
              Claim #{draft.id} created as Draft · Policy Instance #{draft.userPolicyId}
            </p>
            <p className="text-xs text-slate-500 mt-0.5">{draft.description}</p>
          </div>

          <form onSubmit={handleUploadAndSubmit} className="space-y-4">
            <div>
              <label className="label">Supporting Document (recommended)</label>
              <div
                onClick={() => fileRef.current.click()}
                className="border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-xl p-6 text-center cursor-pointer hover:border-brand-400 transition-colors"
              >
                {file ? (
                  <div className="flex items-center justify-center gap-2 text-slate-700 dark:text-slate-300">
                    <File size={18} className="text-brand-500" />
                    <span className="text-sm font-medium">{file.name}</span>
                    <button
                      type="button"
                      onClick={(ev) => { ev.stopPropagation(); setFile(null) }}
                      className="text-slate-400 hover:text-red-500 transition-colors"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <>
                    <Upload size={24} className="mx-auto text-slate-400 mb-2" />
                    <p className="text-sm text-slate-500">Click to select a file</p>
                    <p className="text-xs text-slate-400 mt-1">PDF, JPG, PNG (max 10 MB)</p>
                  </>
                )}
              </div>
              <input
                ref={fileRef}
                type="file"
                className="hidden"
                onChange={(e) => setFile(e.target.files[0])}
                accept=".pdf,.jpg,.jpeg,.png"
              />
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={handleSubmitWithoutDoc}
                disabled={busy}
                className="btn-secondary flex-1 justify-center text-sm"
              >
                {busy ? <Spinner size="sm" /> : <Send size={14} />}
                Submit Without Doc
              </button>
              <button
                id="claim-upload-submit"
                type="submit"
                disabled={busy || !file}
                className="btn-primary flex-1 justify-center"
              >
                {busy ? <Spinner size="sm" /> : <Upload size={15} />}
                {busy ? 'Submitting…' : 'Upload & Submit'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Step 3: Success */}
      {step === 3 && (
        <div className="text-center space-y-4 py-4">
          <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center mx-auto">
            <CheckCircle size={36} className="text-emerald-600" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Claim Submitted!</h3>
            <p className="text-slate-500 text-sm mt-1">
              Your claim #{draft?.id} has been submitted for review. We'll notify you once it's processed.
            </p>
          </div>
          <button onClick={resetAndClose} className="btn-primary mx-auto justify-center">
            Close
          </button>
        </div>
      )}
    </Modal>
  )
}

// ── View Claim Detail Modal ───────────────────────────────
function ClaimDetailModal({ claim, onClose }) {
  const [docs, setDocs]     = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!claim) return
    claimsAPI.getDocumentsByClaimId(claim.id)
      .then((d) => setDocs(Array.isArray(d) ? d : []))
      .catch(() => setDocs([]))
      .finally(() => setLoading(false))
  }, [claim])

  if (!claim) return null

  const badge = getClaimStatusBadge(claim.status)

  return (
    <Modal open={!!claim} onClose={onClose} title="Claim Details" size="lg">
      <div className="space-y-5">
        {/* Timeline */}
        <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-4">
          <p className="text-xs text-slate-400 mb-3 font-semibold uppercase tracking-wider">Claim Progress</p>
          <ClaimTimeline status={claim.status} />
        </div>

        {/* Details grid */}
        <div className="grid grid-cols-2 gap-3">
          {[
            ['Claim ID', `#${claim.id}`],
            ['Policy Instance ID', `#${claim.userPolicyId || '—'}`],
            ['Status', <span className={badge.cls}>{badge.label}</span>],
            ['Submitted', formatDatetime(claim.createdAt || claim.submittedAt)],
          ].map(([k, v], index) => (
            <div key={`${k}-${index}`} className="bg-slate-50 dark:bg-slate-800 rounded-xl p-3">
              <div className="text-xs text-slate-400">{k}</div>
              <div className="text-sm font-semibold text-slate-800 dark:text-white mt-0.5">{v}</div>
            </div>
          ))}
        </div>

        {/* Description */}
        {claim.description && (
          <div className="bg-slate-50 dark:bg-slate-800 rounded-xl p-3">
            <div className="text-xs text-slate-400 mb-1">Description</div>
            <p className="text-sm text-slate-700 dark:text-slate-300">{claim.description}</p>
          </div>
        )}

        {/* Documents */}
        <div>
          <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
            Documents
          </h4>
          {loading ? (
            <div className="flex items-center gap-2 text-slate-400 text-sm py-3">
              <Spinner size="sm" /> Loading documents…
            </div>
          ) : docs.length === 0 ? (
            <p className="text-sm text-slate-400 py-2">No documents uploaded.</p>
          ) : (
            <div className="space-y-2">
              {docs.map((d, index) => (
                <div
                  key={`${d.id || d.documentId}-${index}`}
                  className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800 rounded-xl"
                >
                  <File size={16} className="text-brand-500 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">
                      {d.fileName || d.name || `Document #${d.id}`}
                    </div>
                    <div className="text-xs text-slate-400">{formatDatetime(d.uploadedAt || d.createdAt)}</div>
                  </div>

                  {d.filePath && (
                    <a
                      href={d.filePath.startsWith('http') ? d.filePath : `http://localhost:8083/api/documents/view/${d.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-medium text-brand-600 hover:text-brand-700 flex items-center gap-1 bg-brand-50 dark:bg-brand-900/30 px-2 py-1 rounded-lg transition-colors"
                    >
                      <Eye size={12} /> View
                    </a>
                  )}

                  {d.status && (
                    <span className={getClaimStatusBadge(d.status).cls}>{d.status}</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Modal>
  )
}

// ── Main Page ─────────────────────────────────────────────
export default function ClaimsPage() {
  const { isAdmin, isAuthenticated, isAuthReady } = useAuth()
  const [claims, setClaims]       = useState([])
  const [myPolicies, setMyPolicies] = useState([])
  const [loading, setLoading]     = useState(true)
  const [showNew, setShowNew]     = useState(false)
  const [viewClaim, setViewClaim] = useState(null)
  const [search, setSearch]       = useState('')
  const [page, setPage]           = useState(0)
  const [totalPages, setTotalPages] = useState(0)

  const loadData = async () => {
    if (!isAuthReady || !isAuthenticated) return
    setLoading(true)
    try {
      if (isAdmin) {
        const res = await claimsAPI.adminGetAll({ page, size: 10 })
        setClaims(res.content || [])
        setTotalPages(res.totalPages || 0)
      } else {
        const [cl, mp] = await Promise.all([
          claimsAPI.getMyClaims(),
          policiesAPI.getMyPolicies()
        ])
        setClaims(Array.isArray(cl) ? cl : [])
        setMyPolicies(Array.isArray(mp) ? mp : [])
      }
    } catch (err) {
      toast.error('Failed to load data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadData() }, [isAdmin, isAuthReady, isAuthenticated, page])

  const filtered = search.trim()
    ? claims.filter((c) =>
        String(c.id).includes(search) ||
        String(c.userPolicyId || '').includes(search) ||
        String(c.status || '').toLowerCase().includes(search.toLowerCase()) ||
        (c.description || '').toLowerCase().includes(search.toLowerCase())
      )
    : claims

  if (loading) return <SkeletonTable rows={6} />

  return (
    <div className="space-y-5 animate-slide-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="relative flex-1">
          <FileText size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            id="claims-search"
            value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by ID, policy, status, or description…"
            className="input pl-9"
          />
        </div>
        {!isAdmin && (
          <button
            id="new-claim-btn"
            onClick={() => setShowNew(true)}
            className="btn-primary shrink-0"
          >
            <Upload size={16} /> New Claim
          </button>
        )}
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={FileText}
          title={isAdmin ? 'No claims found' : 'No claims yet'}
          description={
            isAdmin
              ? 'No claims have been submitted yet.'
              : 'Submit a new claim to get started.'
          }
          action={
            !isAdmin && (
              <button onClick={() => setShowNew(true)} className="btn-primary">
                <Upload size={16} /> File a Claim
              </button>
            )
          }
        />
      ) : (
        <div className="card overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
            <h3 className="section-title">
              {isAdmin ? 'All Claims' : 'My Claims'} ({filtered.length})
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 dark:bg-slate-800/50">
                <tr>
                  <th className="table-th">Claim ID</th>
                  <th className="table-th">Policy</th>
                  <th className="table-th">Description</th>
                  <th className="table-th">Status</th>
                  <th className="table-th">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c, index) => {
                  const badge = getClaimStatusBadge(c.status)
                  return (
                    <tr key={`${c.id}-${index}`} className="table-row">
                      <td className="table-td font-mono text-xs">#{c.id}</td>
                      <td className="table-td text-slate-500 text-xs">Instance #{c.userPolicyId || '—'}</td>
                      <td className="table-td text-xs max-w-[200px]">
                        <span className="line-clamp-1">{c.description || '—'}</span>
                      </td>
                      <td className="table-td">
                        <span className={badge.cls}>{badge.label}</span>
                      </td>
                      <td className="table-td">
                        <button
                          id={`view-claim-${c.id}`}
                          onClick={() => setViewClaim(c)}
                          className="btn-secondary text-xs py-1 px-3"
                        >
                          <Eye size={13} /> View
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          {isAdmin && totalPages > 1 && (
            <div className="px-5 py-3 border-t border-slate-200 dark:border-slate-700 flex justify-center gap-4">
               <button 
                disabled={page === 0} 
                onClick={() => setPage(p => p - 1)}
                className="btn-secondary py-1 px-3 text-xs"
              >
                Previous
              </button>
              <span className="text-xs font-medium self-center">Page {page + 1} of {totalPages}</span>
              <button 
                disabled={page >= totalPages - 1} 
                onClick={() => setPage(p => p + 1)}
                className="btn-secondary py-1 px-3 text-xs"
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}

      {/* New Claim Modal */}
      <NewClaimModal
        open={showNew}
        onClose={() => setShowNew(false)}
        myPolicies={myPolicies}
        onClaimCreated={loadData}
      />

      {/* View Claim Modal */}
      <ClaimDetailModal
        claim={viewClaim}
        onClose={() => setViewClaim(null)}
      />
    </div>
  )
}
