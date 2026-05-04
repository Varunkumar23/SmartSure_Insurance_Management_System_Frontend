import React, { useEffect, useState, useCallback, useMemo } from 'react'
import { claimsAPI } from '../../services/api'
import { getClaimStatusBadge } from '../../utils/helpers'
import { SkeletonTable } from '../../components/common/Skeleton'
import Modal from '../../components/common/Modal'
import toast from 'react-hot-toast'
import Spinner from '../../components/common/Spinner'
import EmptyState from '../../components/common/EmptyState'
import { 
  FileText, Search, Eye, CheckCircle, XCircle, Shield,
  ExternalLink, Clock, AlertCircle, FileSearch, Filter,
  User, Mail, Calendar, ClipboardList, ChevronRight
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

export default function ManageClaims() {
  const { isAuthReady, isAuthenticated } = useAuth()
  const [claims, setClaims] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [activeTab, setActiveTab] = useState('ALL')
  const [viewClaim, setViewClaim] = useState(null)
  const [documents, setDocuments] = useState([])
  const [loadingDocs, setLoadingDocs] = useState(false)
  const [reviewingId, setReviewingId] = useState(null)

  const loadClaims = useCallback(async () => {
    if (!isAuthReady || !isAuthenticated) return
    setLoading(true)
    try {
      const res = await claimsAPI.adminGetAll()
      const data = res.content || res;
      setClaims(Array.isArray(data) ? data : [])
    } catch (err) {
      toast.error('Failed to load claims')
    } finally {
      setLoading(false)
    }
  }, [isAuthReady, isAuthenticated])

  useEffect(() => {
    loadClaims()
  }, [loadClaims])

  const fetchDocuments = async (claimId) => {
    setLoadingDocs(true)
    try {
      const docs = await claimsAPI.getDocumentsByClaimId(claimId)
      setDocuments(Array.isArray(docs) ? docs : [])
    } catch (err) {
      console.error("Docs load error:", err)
    } finally {
      setLoadingDocs(false)
    }
  }

  const handleViewDocument = async (doc) => {
    if (doc.filePath?.startsWith('http')) {
      window.open(doc.filePath, '_blank');
      return;
    }
    
    try {
      const response = await claimsAPI.viewDocument(doc.id);
      const blob = new Blob([response], { type: response.type || 'application/octet-stream' });
      const url = window.URL.createObjectURL(blob);
      window.open(url, '_blank');
    } catch (err) {
      toast.error('Could not open document');
    }
  };

  const handleOpenClaim = (claim) => {
    setViewClaim(claim)
    setDocuments([])
    fetchDocuments(claim.id)
  }

  const handleReview = async (claimId, action) => {
    setReviewingId(`${claimId}-${action}`)
    try {
      await claimsAPI.adminReview(claimId, action)
      setClaims((cs) => cs.map((c) => (c.id === claimId ? { ...c, status: action } : c)))
      toast.success(`Claim ${action.toLowerCase()} successfully`)
      if (viewClaim?.id === claimId) {
        setViewClaim(prev => ({ ...prev, status: action }))
      }
    } catch (err) {
      toast.error(err.message || 'Action failed')
    } finally {
      setReviewingId(null)
    }
  }

  const filteredClaims = useMemo(() => {
    return claims.filter(c => {
      const matchesSearch = 
        String(c.id).includes(search) || 
        c.description?.toLowerCase().includes(search.toLowerCase()) ||
        c.userEmail?.toLowerCase().includes(search.toLowerCase());
      
      const matchesTab = activeTab === 'ALL' || 
        (activeTab === 'PENDING' && ['SUBMITTED', 'UNDER_REVIEW'].includes(c.status)) ||
        (activeTab === 'APPROVED' && c.status === 'APPROVED') ||
        (activeTab === 'REJECTED' && c.status === 'REJECTED');

      return matchesSearch && matchesTab;
    });
  }, [claims, search, activeTab]);

  const stats = useMemo(() => ({
    all: claims.length,
    pending: claims.filter(c => ['SUBMITTED', 'UNDER_REVIEW'].includes(c.status)).length,
    approved: claims.filter(c => c.status === 'APPROVED').length,
    rejected: claims.filter(c => c.status === 'REJECTED').length
  }), [claims]);

  return (
    <div className="space-y-8 animate-slide-up pb-10">
      {/* Dynamic Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-50 dark:bg-brand-900/20 text-brand-600 dark:text-brand-400 text-[10px] font-black uppercase tracking-widest">
            <ClipboardList size={12} />
            System Administration
          </div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Claims Management</h1>
          <p className="text-slate-500 text-sm max-w-md">Review, verify, and process insurance claims with high-precision tracking.</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="relative group">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand-500 transition-colors" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search claims..."
              className="w-full md:w-80 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl pl-12 pr-4 py-3.5 text-sm focus:ring-2 focus:ring-brand-500 transition-all shadow-inner"
            />
          </div>
          <button onClick={loadClaims} className="p-3.5 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-600 hover:bg-brand-500 hover:text-white transition-all">
            <Filter size={18} />
          </button>
        </div>
      </div>

      {/* Tabs & Content */}
      <div className="space-y-6">
        <div className="flex items-center gap-2 p-1 bg-slate-100 dark:bg-slate-800/50 rounded-2xl w-fit">
          {[
            { id: 'ALL', label: 'All', count: stats.all },
            { id: 'PENDING', label: 'Pending', count: stats.pending },
            { id: 'APPROVED', label: 'Approved', count: stats.approved },
            { id: 'REJECTED', label: 'Rejected', count: stats.rejected }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-6 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                activeTab === tab.id 
                  ? 'bg-white dark:bg-slate-700 text-brand-600 dark:text-white shadow-sm scale-105' 
                  : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
            >
              {tab.label}
              <span className={`px-1.5 py-0.5 rounded-md text-[10px] ${
                activeTab === tab.id ? 'bg-brand-100 dark:bg-brand-900/40' : 'bg-slate-200 dark:bg-slate-800'
              }`}>
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden">
          {loading ? (
            <div className="p-8"><SkeletonTable rows={8} /></div>
          ) : filteredClaims.length === 0 ? (
            <div className="p-20 text-center space-y-4">
              <div className="w-20 h-20 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto">
                <FileSearch size={32} className="text-slate-300" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-800 dark:text-white">No Claims Found</h3>
                <p className="text-sm text-slate-500">We couldn't find any claims matching your criteria.</p>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800">
                    <th className="px-8 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Reference</th>
                    <th className="px-6 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Customer</th>
                    <th className="px-6 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Policy Connection</th>
                    <th className="px-6 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                    <th className="px-8 py-5 text-right text-[10px] font-black text-slate-400 uppercase tracking-widest">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 dark:divide-slate-800/50">
                  {filteredClaims.map((c) => {
                    const badge = getClaimStatusBadge(c.status)
                    return (
                      <tr key={c.id} className="group hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                        <td className="px-8 py-6">
                          <div className="flex flex-col">
                            <span className="text-sm font-black text-slate-900 dark:text-white">CL-{String(c.id).padStart(4, '0')}</span>
                            <span className="text-[10px] text-slate-400 font-medium">{c.createdAt ? new Date(c.createdAt).toLocaleDateString() : 'Recent'}</span>
                          </div>
                        </td>
                        <td className="px-6 py-6">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-brand-50 dark:bg-brand-900/20 flex items-center justify-center text-brand-600 text-xs font-bold">
                              {c.userEmail?.charAt(0).toUpperCase() || '?'}
                            </div>
                            <div className="flex flex-col max-w-[180px]">
                              <span className="text-sm font-bold text-slate-700 dark:text-slate-200 truncate" title={c.userEmail}>
                                {c.userEmail && c.userEmail !== 'unknown@smartsure.com' ? c.userEmail : (c.userPolicyId ? `User for Policy #${c.userPolicyId}` : 'Legacy Record')}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-6 text-sm text-slate-500 font-medium">
                          {c.userPolicyId ? (
                            <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-[11px] font-bold">
                              <Shield size={12} className="text-slate-400" />
                              ID: {c.userPolicyId}
                            </div>
                          ) : (
                            <span className="italic text-slate-400">Not linked</span>
                          )}
                        </td>
                        <td className="px-6 py-6">
                          <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-wider ${badge.cls}`}>
                             <div className={`w-1.5 h-1.5 rounded-full ${badge.cls.split(' ')[0].replace('bg-', 'bg-').replace('100', '500')}`} />
                             {badge.label}
                          </span>
                        </td>
                        <td className="px-8 py-6 text-right">
                          <button
                            onClick={() => handleOpenClaim(c)}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 dark:bg-slate-700 text-white text-xs font-bold hover:bg-brand-600 transition-all shadow-sm hover:shadow-brand-500/20 active:scale-95"
                          >
                            <Eye size={14} /> Review
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Modern Detailed Modal */}
      <Modal open={!!viewClaim} onClose={() => setViewClaim(null)} title="Claim Dossier" size="lg">
        {viewClaim && (
          <div className="space-y-8 py-2">
            {/* Dossier Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-brand-600 flex items-center justify-center text-white shadow-lg shadow-brand-500/30">
                  <ClipboardList size={28} />
                </div>
                <div>
                  <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Claim CL-{String(viewClaim.id).padStart(4, '0')}</h3>
                  <div className="flex items-center gap-3 text-sm text-slate-500 font-medium">
                    <span className="flex items-center gap-1.5"><Calendar size={14} /> {viewClaim.createdAt ? new Date(viewClaim.createdAt).toLocaleDateString() : 'Recent'}</span>
                    <span className="w-1 h-1 rounded-full bg-slate-300" />
                    <span className="flex items-center gap-1.5"><Shield size={14} /> Policy #{viewClaim.userPolicyId || 'N/A'}</span>
                  </div>
                </div>
              </div>
              <div className={`px-5 py-2 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-sm ${getClaimStatusBadge(viewClaim.status).cls}`}>
                {viewClaim.status}
              </div>
            </div>

            {/* Dossier Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left Column: Details */}
              <div className="lg:col-span-2 space-y-8">
                <div className="space-y-4">
                  <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <ClipboardList size={14} /> Incident Narrative
                  </h4>
                  <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-300 text-sm leading-relaxed shadow-inner">
                    {viewClaim.description || 'No detailed narrative provided for this claim.'}
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      <FileText size={14} /> Evidence & Documentation
                    </h4>
                    <span className="text-[10px] font-bold px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-500 rounded-md">
                      {documents.length} Files
                    </span>
                  </div>
                  
                  {loadingDocs ? (
                    <div className="flex flex-col items-center justify-center p-12 space-y-3">
                      <Spinner size="lg" />
                      <span className="text-xs font-bold text-slate-400">Loading dossiers...</span>
                    </div>
                  ) : documents.length === 0 ? (
                    <div className="p-10 border-2 border-dashed border-slate-100 dark:border-slate-800 rounded-3xl text-center">
                      <AlertCircle size={28} className="mx-auto text-slate-200 mb-3" />
                      <p className="text-sm font-bold text-slate-400 italic">No supporting evidence found.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {documents.map((doc) => (
                        <div key={doc.id} className="flex items-center justify-between p-4 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl group hover:border-brand-500 hover:shadow-md transition-all cursor-default">
                          <div className="flex items-center gap-3 overflow-hidden">
                             <div className="w-12 h-12 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400 shrink-0 overflow-hidden border border-slate-100 dark:border-slate-700">
                                {doc.filePath?.match(/\.(jpg|jpeg|png|gif)$/i) && doc.filePath?.startsWith('http') ? (
                                  <img src={doc.filePath} alt="preview" className="w-full h-full object-cover" />
                                ) : (
                                  <FileText size={22} />
                                )}
                             </div>
                             <div className="overflow-hidden">
                                <div className="text-xs font-black text-slate-800 dark:text-slate-200 truncate pr-2" title={doc.fileName}>{doc.fileName || 'document.pdf'}</div>
                                <div className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                                  <div className="w-1 h-1 rounded-full bg-brand-500" />
                                  {doc.status || 'PENDING'}
                                </div>
                             </div>
                          </div>
                          <button 
                            onClick={() => handleViewDocument(doc)}
                            className="w-10 h-10 flex items-center justify-center rounded-xl text-slate-400 hover:bg-brand-50 hover:text-brand-600 transition-all"
                            title="Examine Document"
                          >
                            <ExternalLink size={18} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Right Column: Customer Info & Actions */}
              <div className="space-y-6">
                <div className="bg-slate-50 dark:bg-slate-800/30 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 space-y-6">
                  <div className="space-y-4">
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Customer Dossier</h4>
                    <div className="space-y-4">
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-lg bg-white dark:bg-slate-700 flex items-center justify-center text-slate-400 shadow-sm">
                          <Mail size={16} />
                        </div>
                        <div className="flex-1 overflow-hidden">
                          <div className="text-[10px] font-bold text-slate-400 uppercase">Email Address</div>
                          <div className="text-xs font-black text-slate-700 dark:text-slate-200 truncate" title={viewClaim.userEmail}>
                            {viewClaim.userEmail && viewClaim.userEmail !== 'unknown@smartsure.com' ? viewClaim.userEmail : 'Legacy Record'}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-lg bg-white dark:bg-slate-700 flex items-center justify-center text-slate-400 shadow-sm">
                          <Shield size={16} />
                        </div>
                        <div>
                          <div className="text-[10px] font-bold text-slate-400 uppercase">Policy ID</div>
                          <div className="text-xs font-black text-slate-700 dark:text-slate-200">#{viewClaim.userPolicyId || 'N/A'}</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-6 border-t border-slate-200 dark:border-slate-700 space-y-4">
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Administrative Action</h4>
                    
                    {['SUBMITTED', 'UNDER_REVIEW'].includes(viewClaim.status) ? (
                      <div className="flex flex-col gap-3">
                        <button
                          onClick={() => handleReview(viewClaim.id, 'APPROVED')}
                          disabled={!!reviewingId}
                          className="w-full py-4 rounded-2xl bg-emerald-600 text-white font-black text-xs uppercase tracking-widest hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50"
                        >
                          {reviewingId === `${viewClaim.id}-APPROVED` ? <Spinner size="sm" /> : <CheckCircle size={16} />}
                          Authorize
                        </button>
                        <button
                          onClick={() => handleReview(viewClaim.id, 'REJECTED')}
                          disabled={!!reviewingId}
                          className="w-full py-4 rounded-2xl bg-white dark:bg-slate-700 text-rose-600 dark:text-rose-400 font-black text-xs uppercase tracking-widest hover:bg-rose-50 dark:hover:bg-rose-900/10 transition-all border border-rose-100 dark:border-rose-900/30 flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50"
                        >
                          {reviewingId === `${viewClaim.id}-REJECTED` ? <Spinner size="sm" /> : <XCircle size={16} />}
                          Reject Dossier
                        </button>
                      </div>
                    ) : (
                      <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-700 text-center text-[10px] font-black text-slate-500 uppercase tracking-widest border border-slate-200 dark:border-slate-600">
                        Resolution Finalized
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
