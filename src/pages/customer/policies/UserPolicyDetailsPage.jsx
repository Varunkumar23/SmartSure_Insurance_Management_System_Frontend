import React, { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { policiesAPI } from '../../../services/api';
import { formatCurrency, getPolicyStatusBadge } from '../../../utils/helpers';
import { 
  Shield, Calendar, ArrowLeft, CreditCard, CheckCircle2, 
  Clock, AlertCircle, Building2, Wallet, Zap 
} from 'lucide-react';
import { SkeletonCard, SkeletonTable } from '../../../components/common/Skeleton';
import toast from 'react-hot-toast';
import Spinner from '../../../components/common/Spinner';
import { useAuth } from '../../../context/AuthContext';

export default function UserPolicyDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [policy, setPolicy] = useState(null);
  const [installments, setInstallments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [pDetails, pInstallments] = await Promise.all([
        policiesAPI.getUserPolicyDetails(id),
        policiesAPI.getInstallments(id)
      ]);
      setPolicy(pDetails);
      setInstallments(pInstallments);
    } catch (err) {
      toast.error('Failed to load policy details');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handlePayInstallment = async (installment) => {
    if (paying) return;

    const options = {
      key: "rzp_test_SkN4wFN0o3WXbb", // Test Key
      amount: Math.round(installment.amount * 100),
      currency: "INR",
      name: "SmartSure Premium",
      description: `Premium Payment - Month ${installment.monthNumber}`,
      handler: async function (response) {
        setPaying(installment.id);
        try {
          await policiesAPI.payInstallment({
            installmentId: installment.id,
            razorpayPaymentId: response.razorpay_payment_id
          });
          toast.success(`Month ${installment.monthNumber} paid successfully!`);
          fetchData(); // Refresh
        } catch (err) {
          toast.error(err.message || "Payment verification failed");
        } finally {
          setPaying(null);
        }
      },
      prefill: {
        name: user?.name || "Customer",
        email: user?.email || "",
      },
      theme: { color: "#2563eb" },
    };

    const rzp = new window.Razorpay(options);
    rzp.open();
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <SkeletonCard />
        <SkeletonTable rows={5} />
      </div>
    );
  }

  if (!policy) return null;

  const paidCount = installments.filter(i => i.status === 'PAID').length;
  const totalCount = installments.length;
  const progress = (paidCount / totalCount) * 100;
  const nextInstallment = installments.find(i => i.status !== 'PAID');
  const badge = getPolicyStatusBadge(policy.status);

  return (
    <div className="space-y-6 animate-slide-up pb-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link to="/my-policies" className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors text-slate-500">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <div className="text-[10px] uppercase font-bold text-brand-600 tracking-wider flex items-center gap-1 mb-0.5">
               <Building2 size={12} /> {policy.providerName || "SmartSure Partner"}
            </div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              {policy.policyName}
              <span className={badge.cls + " text-xs py-0.5"}>{badge.label}</span>
            </h1>
          </div>
        </div>
        
        <div className="flex gap-3">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex items-center gap-4 shadow-sm">
             <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center text-blue-600">
                <CreditCard size={24} />
             </div>
             <div>
                <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Premium</div>
                <div className="text-lg font-bold text-slate-900 dark:text-white">
                    {formatCurrency(policy.premiumAmount)} <span className="text-xs font-normal text-slate-400">/mo</span>
                </div>
             </div>
          </div>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Progress Card */}
        <div className="lg:col-span-2 card p-6 bg-gradient-to-br from-white to-slate-50 dark:from-slate-900 dark:to-slate-800/50">
           <div className="flex items-center justify-between mb-6">
              <h3 className="font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <CheckCircle2 size={18} className="text-emerald-500" />
                Payment Progress
              </h3>
              <span className="text-sm font-medium text-slate-500">{paidCount} of {totalCount} months paid</span>
           </div>
           
           <div className="relative h-4 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden mb-8">
              <div 
                className="absolute top-0 left-0 h-full bg-brand-600 transition-all duration-1000 ease-out rounded-full shadow-[0_0_10px_rgba(37,99,235,0.4)]"
                style={{ width: `${progress}%` }}
              />
           </div>

           <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="space-y-1">
                <div className="text-[10px] text-slate-400 uppercase font-bold">Start Date</div>
                <div className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  {new Date(policy.purchaseDate).toLocaleDateString()}
                </div>
              </div>
              <div className="space-y-1">
                <div className="text-[10px] text-slate-400 uppercase font-bold">Expiry Date</div>
                <div className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                   {new Date(policy.expiryDate).toLocaleDateString()}
                </div>
              </div>
              <div className="space-y-1">
                <div className="text-[10px] text-slate-400 uppercase font-bold">Total Paid</div>
                <div className="text-sm font-semibold text-emerald-600">
                   {formatCurrency(paidCount * policy.premiumAmount)}
                </div>
              </div>
              <div className="space-y-1">
                <div className="text-[10px] text-slate-400 uppercase font-bold">Remaining</div>
                <div className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                   {formatCurrency((totalCount - paidCount) * policy.premiumAmount)}
                </div>
              </div>
           </div>
        </div>

        {/* Next Due Card */}
        <div className="card p-6 border-brand-100 dark:border-brand-900/30 bg-brand-50/30 dark:bg-brand-900/5 relative overflow-hidden">
            <div className="absolute -top-6 -right-6 w-24 h-24 bg-brand-600/10 rounded-full blur-2xl" />
            
            <h3 className="font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-2 mb-6">
              <Calendar size={18} className="text-brand-600" />
              Next Payment
            </h3>

            {nextInstallment ? (
              <div className="space-y-4">
                 <div>
                    <div className="text-3xl font-bold text-slate-900 dark:text-white">
                      {formatCurrency(nextInstallment.amount)}
                    </div>
                    <div className="text-sm text-slate-500 mt-1 flex items-center gap-1">
                       Due on {new Date(nextInstallment.dueDate).toLocaleDateString()}
                    </div>
                 </div>

                 <button 
                  onClick={() => handlePayInstallment(nextInstallment)}
                  disabled={!!paying}
                  className="w-full btn-primary py-3 justify-center shadow-lg shadow-brand-600/20"
                 >
                   {paying === nextInstallment.id ? <Spinner size="sm" /> : <><CreditCard size={18} /> Pay Now</>}
                 </button>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-4 text-center">
                 <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-900/20 flex items-center justify-center text-emerald-600 mb-2">
                    <CheckCircle2 size={24} />
                 </div>
                 <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400">All payments complete!</p>
              </div>
            )}
        </div>
      </div>

      {/* Policy Detailed Info */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
         <div className="lg:col-span-2 card p-6 space-y-6">
            <div>
               <h3 className="font-semibold text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2 text-sm uppercase tracking-wider">
                  <Shield size={16} className="text-brand-600" /> Policy Coverage & Description
               </h3>
               <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {policy.description || "No detailed description available for this policy."}
               </p>
            </div>

            {policy.features && (
              <div>
                 <h3 className="font-semibold text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2 text-sm uppercase tracking-wider">
                    <Zap size={16} className="text-brand-600" /> Included Benefits
                 </h3>
                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {policy.features.split(',').map((f, i) => (
                      <div key={i} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-400">
                         <CheckCircle2 size={16} className="text-emerald-500 mt-0.5 shrink-0" />
                         <span>{f.trim()}</span>
                      </div>
                    ))}
                 </div>
              </div>
            )}
         </div>

         <div className="card p-6 space-y-4 h-fit">
            <h3 className="font-semibold text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2 text-sm uppercase tracking-wider border-b border-slate-100 dark:border-slate-800 pb-4">
                Insurance Details
            </h3>
            <div className="space-y-4">
               {[
                 { label: "Sum Insured", value: formatCurrency(policy.coverageAmount || 0), icon: <Wallet size={16}/>, color: "text-brand-600" },
                 { label: "Claim Limit", value: formatCurrency(policy.claimLimit || 0), icon: <Shield size={16}/>, color: "text-brand-600" },
                 { label: "Waiting Period", value: `${policy.waitingPeriod || 0} Days`, icon: <Clock size={16}/>, color: "text-brand-600" },
                 { label: "Policy Type", value: policy.category, icon: <Zap size={16}/>, color: "text-brand-600" },
               ].map((item, i) => (
                 <div key={i} className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-slate-500 text-sm">
                       <span className={item.color}>{item.icon}</span>
                       {item.label}
                    </div>
                    <div className="text-sm font-bold text-slate-800 dark:text-slate-100">{item.value}</div>
                 </div>
               ))}
            </div>
         </div>
      </div>

      {/* Payment Schedule Table */}
      <div className="card overflow-hidden">
        <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-white dark:bg-slate-900">
           <h3 className="font-semibold text-slate-800 dark:text-slate-100">Payment Schedule</h3>
           <div className="flex items-center gap-4 text-xs">
              <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-500"></span> Paid</div>
              <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-amber-500"></span> Pending</div>
              <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-rose-500"></span> Overdue</div>
           </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/50 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                <th className="px-6 py-4">Month</th>
                <th className="px-6 py-4">Due Date</th>
                <th className="px-6 py-4">Amount</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {installments.map((inst) => {
                const isPaid = inst.status === 'PAID';
                const isOverdue = inst.status === 'OVERDUE';
                const isPending = inst.status === 'PENDING';
                
                return (
                  <tr key={inst.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-slate-700 dark:text-slate-200">
                         Month {inst.monthNumber}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-sm text-slate-500">
                        <Clock size={14} />
                        {new Date(inst.dueDate).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-bold text-slate-900 dark:text-white">
                        {formatCurrency(inst.amount)}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {isPaid ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 uppercase tracking-wider">
                          <CheckCircle2 size={10} /> Paid
                        </span>
                      ) : isOverdue ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400 uppercase tracking-wider">
                          <AlertCircle size={10} /> Overdue
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 uppercase tracking-wider">
                          <Clock size={10} /> Pending
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {!isPaid && (
                        <button 
                          onClick={() => handlePayInstallment(inst)}
                          disabled={!!paying}
                          className="text-brand-600 hover:text-brand-700 font-bold text-xs uppercase tracking-wider disabled:opacity-50"
                        >
                          {paying === inst.id ? <Spinner size="xs" /> : 'Pay Now'}
                        </button>
                      )}
                      {isPaid && inst.razorpayPaymentId && (
                        <span className="text-[10px] font-mono text-slate-400">
                          Ref: {inst.razorpayPaymentId}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
