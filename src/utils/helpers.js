export const formatCurrency = (amount, currency = 'INR') =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount)

export const formatDate = (date) => {
  if (!date) return '—'
  return new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(date))
}

export const formatDatetime = (date) => {
  if (!date) return '—'
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  }).format(new Date(date))
}

// Backend ClaimStatus enum: DRAFT, SUBMITTED, UNDER_REVIEW, APPROVED, REJECTED, CLOSED
export const getClaimStatusBadge = (status) => {
  const map = {
    DRAFT:        { cls: 'badge badge-gray',   label: 'Draft' },
    SUBMITTED:    { cls: 'badge badge-blue',   label: 'Submitted' },
    REVIEW:       { cls: 'badge badge-yellow', label: 'Under Review' },   // legacy compat
    UNDER_REVIEW: { cls: 'badge badge-yellow', label: 'Under Review' },
    APPROVED:     { cls: 'badge badge-green',  label: 'Approved' },
    REJECTED:     { cls: 'badge badge-red',    label: 'Rejected' },
    CLOSED:       { cls: 'badge badge-gray',   label: 'Closed' },
  }
  return map[status?.toUpperCase()] || { cls: 'badge badge-gray', label: status || 'Unknown' }
}

// Backend Policy Status enum: ACTIVE, INACTIVE, EXPIRED, CANCELLED, PENDING
export const getPolicyStatusBadge = (status) => {
  const map = {
    ACTIVE:    { cls: 'badge badge-green',  label: 'Active' },
    AVAILABLE: { cls: 'badge badge-blue',   label: 'Available' },
    INACTIVE:  { cls: 'badge badge-gray',   label: 'Inactive' },
    EXPIRED:   { cls: 'badge badge-red',    label: 'Expired' },
    CANCELLED: { cls: 'badge badge-red',    label: 'Cancelled' },
    PENDING:   { cls: 'badge badge-yellow', label: 'Pending' },
  }
  return map[status?.toUpperCase()] || { cls: 'badge badge-gray', label: status || 'Unknown' }
}

export const truncate = (str, n = 40) =>
  str && str.length > n ? str.slice(0, n) + '…' : str

// Derive a friendly display name from a user object
// Backend UserResponse has: { id, email, role } — no firstName/name field
export const getDisplayName = (user) =>
  user?.name || user?.firstName || user?.email?.split('@')[0] || 'User'

// Derive initials for avatar
export const getInitials = (user) =>
  (user?.name?.[0] || user?.firstName?.[0] || user?.email?.[0] || 'U').toUpperCase()
