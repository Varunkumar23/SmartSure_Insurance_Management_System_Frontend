import React, { useEffect, useState, useCallback } from "react";
import { policiesAPI } from "../../../services/api";
import { formatCurrency, getPolicyStatusBadge } from "../../../utils/helpers";
import { SkeletonCard } from "../../../components/common/Skeleton";
import EmptyState from "../../../components/common/EmptyState";
import Modal from "../../../components/common/Modal";
import toast from "react-hot-toast";
import { 
  Shield, Search, ShoppingCart, Eye, CheckCircle, 
  Award, Building2, Zap, Clock, Wallet, CreditCard 
} from "lucide-react";
import Spinner from "../../../components/common/Spinner";

import { useAuth } from "../../../context/AuthContext";

export default function PoliciesPage() {
  const { isAuthReady, isAuthenticated, user } = useAuth();
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [selected, setSelected] = useState(null);
  const [buying, setBuying] = useState(null);

  const fetchPolicies = useCallback(async () => {
    if (!isAuthReady || !isAuthenticated) return;
    setLoading(true);
    try {
      const res = await policiesAPI.getAll({
        category: category || undefined,
        search: search || undefined,
      });

      setPolicies(Array.isArray(res) ? res : []);
    } catch (err) {
      toast.error("Failed to load policies");
    } finally {
      setLoading(false);
    }
  }, [isAuthReady, isAuthenticated, category, search]);

  useEffect(() => {
    fetchPolicies();
  }, [fetchPolicies]);

  const handleBuy = async (policy, closeModal = false) => {
    const policyId = policy.id;
    if (buying) return;

    setBuying(policyId);
    try {
      await policiesAPI.purchase({
        policyId: policyId
      });
      toast.success("Policy added to your dashboard! Please pay the first installment to activate coverage.");
      if (closeModal) setSelected(null);
      fetchPolicies(); // Refresh status
    } catch (err) {
      toast.error(err.message || "Purchase failed");
    } finally {
      setBuying(null);
    }
  };

  return (
    <div className="space-y-5 animate-slide-up">
      {/* Search and Category bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-[2]">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            id="policies-search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search policies…"
            className="input pl-9"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="input flex-1"
        >
          <option value="">All Categories</option>
          <option value="HEALTH">Health</option>
          <option value="LIFE">Life</option>
          <option value="MOTOR">Motor</option>
          <option value="HOME">Home</option>
          <option value="TRAVEL">Travel</option>
          <option value="OTHER">Other</option>
        </select>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : policies.length === 0 ? (
        <EmptyState
          icon={Shield}
          title="No policies found"
          description="Try a different search query or category."
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {policies.map((p, index) => {
            const badge = getPolicyStatusBadge(p.status);
            const id = p.id;
            const features = p.features ? p.features.split(',').slice(0, 2) : [];
            
            return (
              <div
                key={`${id}-${index}`}
                className="card-hover p-5 flex flex-col gap-3 relative overflow-hidden"
              >
                {p.isRecommended && (
                  <div className="absolute -right-8 top-5 bg-brand-600 text-white text-[9px] font-bold py-1 px-10 rotate-45 shadow-sm">
                    RECOMMENDED
                  </div>
                )}

                <div className="flex items-start justify-between">
                  <div className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-900/20 flex items-center justify-center">
                    <Shield size={20} className="text-brand-600" />
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className={badge.cls}>{badge.label}</span>
                    <span className="text-[10px] uppercase font-bold text-slate-400">
                      {p.category}
                    </span>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-white leading-tight">
                    {p.policyName || `Insurance Policy`}
                  </h3>
                  <div className="flex items-center gap-1 text-[10px] text-brand-600 font-medium mt-0.5">
                    <Building2 size={10} /> {p.providerName || "SmartSure Partner"}
                  </div>
                </div>

                <div className="space-y-2 py-1">
                   <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500">Coverage</span>
                      <span className="font-bold text-slate-800 dark:text-slate-200">{formatCurrency(p.coverageAmount || 0)}</span>
                   </div>
                   {features.length > 0 && (
                     <div className="space-y-1 mt-1">
                        {features.map((f, i) => (
                          <div key={i} className="flex items-center gap-1.5 text-[10px] text-slate-500">
                             <CheckCircle size={10} className="text-emerald-500" />
                             <span className="truncate">{f.trim()}</span>
                          </div>
                        ))}
                     </div>
                   )}
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-700 mt-auto">
                  <div>
                    <div className="text-lg font-bold text-slate-900 dark:text-white">
                      {p.premiumAmount ? formatCurrency(p.premiumAmount) : "—"}
                    </div>
                    <div className="text-[10px] text-slate-400">
                      {p.tenure ? `${p.tenure} months` : "per year"}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      id={`policy-details-${id}`}
                      onClick={() => setSelected(p)}
                      className="p-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors text-slate-600 dark:text-slate-300"
                      title="Details"
                    >
                      <Eye size={16} />
                    </button>
                    <button
                      id={`policy-buy-${id}`}
                      onClick={() => handleBuy(p)}
                      disabled={buying === id}
                      className="btn-primary text-xs py-1.5 px-3"
                    >
                      {buying === id ? (
                        <Spinner size="sm" />
                      ) : (
                        <ShoppingCart size={14} />
                      )}
                      Buy
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Detail modal */}
      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title="Policy Details"
        size="md"
      >
        {selected && (
          <div className="space-y-4">
            <div className="flex items-start justify-between">
              <div className="w-14 h-14 rounded-2xl bg-brand-50 dark:bg-brand-900/20 flex items-center justify-center">
                <Shield size={28} className="text-brand-600" />
              </div>
              {selected.isRecommended && (
                <span className="inline-flex items-center gap-1 px-3 py-1 bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 rounded-full text-xs font-bold uppercase tracking-wider">
                   <Award size={14} /> Recommended
                </span>
              )}
            </div>

            <div>
              <div className="text-[10px] uppercase font-bold text-brand-600 tracking-wider flex items-center gap-1 mb-1">
                <Building2 size={12} /> {selected.providerName || "SmartSure Insurance Partner"}
              </div>
              <h4 className="text-xl font-bold text-slate-900 dark:text-white leading-tight">
                {selected.policyName || `Insurance Policy`}
              </h4>
              {selected.description && (
                <p className="text-slate-500 text-sm mt-2 leading-relaxed">
                  {selected.description}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                { label: "Coverage", value: formatCurrency(selected.coverageAmount || 0), icon: <Wallet size={14}/> },
                { label: "Monthly Premium", value: formatCurrency(selected.premiumAmount || 0), icon: <CreditCard size={14}/> },
                { label: "Tenure", value: `${selected.tenure || 12} Months`, icon: <Clock size={14}/> },
                { label: "Claim Limit", value: formatCurrency(selected.claimLimit || 0), icon: <Shield size={14}/> },
                { label: "Waiting Period", value: `${selected.waitingPeriod || 0} Days`, icon: <Clock size={14}/> },
                { label: "Category", value: selected.category, icon: <Zap size={14}/> },
              ].map((item, index) => (
                <div
                  key={index}
                  className="bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 rounded-xl p-3"
                >
                  <div className="text-[10px] text-slate-400 mb-1 flex items-center gap-1 uppercase font-bold">
                    {item.icon} {item.label}
                  </div>
                  <div className="text-sm font-bold text-slate-800 dark:text-slate-100">
                    {item.value}
                  </div>
                </div>
              ))}
            </div>

            {selected.features && (
              <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-4 border border-slate-100 dark:border-slate-800">
                <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <Zap size={14} className="text-brand-600" /> Key Features & Benefits
                </h5>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2">
                  {selected.features.split(',').map((f, i) => (
                    <div key={i} className="text-sm text-slate-600 dark:text-slate-300 flex items-start gap-2">
                       <CheckCircle size={14} className="text-emerald-500 mt-0.5 shrink-0" />
                       <span>{f.trim()}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {selected.requiredDocuments &&
              selected.requiredDocuments.length > 0 && (
                <div className="bg-amber-50/50 dark:bg-amber-900/5 border border-amber-100 dark:border-amber-900/20 rounded-xl p-4">
                  <h5 className="text-xs font-bold text-amber-800 dark:text-amber-400 uppercase tracking-wider mb-2">
                    Required Documents
                  </h5>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                    {selected.requiredDocuments.map((doc, i) => (
                      <li
                        key={i}
                        className="text-sm text-amber-700 dark:text-amber-300 flex items-center gap-2"
                      >
                        <CheckCircle size={14} className="shrink-0" /> {doc}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setSelected(null)}
                className="btn-secondary flex-1 justify-center py-3"
              >
                Close
              </button>
              <button
                id={`policy-modal-buy-${selected.id}`}
                onClick={() => handleBuy(selected, true)}
                disabled={buying === selected.id}
                className="btn-primary flex-1 justify-center py-3 shadow-lg shadow-brand-600/20"
              >
                {buying === selected.id ? (
                  <Spinner size="sm" />
                ) : (
                  <ShoppingCart size={18} />
                )}
                Purchase Policy
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
