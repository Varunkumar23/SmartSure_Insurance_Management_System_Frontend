import axios from "axios";
import toast from "react-hot-toast";

const BASE_URL = "http://localhost:9091";

const api = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
});

/* =========================
   REQUEST INTERCEPTOR
   ========================= */
api.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error),
);

/* =========================
   RESPONSE INTERCEPTOR
   ========================= */
api.interceptors.response.use(
  (response) => {
    const body = response.data;

    // Unwrap ApiResponse<T>
    if (body && typeof body === "object" && "success" in body) {
      if (body.success === false) {
        return Promise.reject(new Error(body.message || "Operation failed"));
      }
      return "data" in body ? body.data : body;
    }

    return body;
  },
  (error) => {
    const status = error.response ? error.response.status : null;
    const body = error.response ? error.response.data : null;
    let message = (typeof body === "object" ? body?.message : body) || error.message;

    // 📋 USER-FRIENDLY ERROR MAPPING
    const technicalKeywords = [
      "Auth service instance is not found", 
      "Feing", 
      "LoadBalancer", 
      "JDBC", 
      "SQL", 
      "Hibernate", 
      "Connection refused",
      "Gateway Timeout"
    ];

    const containsTechnical = typeof message === 'string' && technicalKeywords.some(key => message.includes(key));

    if (containsTechnical || status >= 500) {
      message = "Service is temporarily unavailable. Please try again later.";
    }

    if (!error.response) {
      message = "Unable to connect. Please check your internet or try again.";
      toast.error(message);
      return Promise.reject(new Error(message));
    }

    console.error(`[API Error ${status}]`, body || error.message);

    // 🔐 AUTH HANDLING
    if (status === 401) {
      if (!error.config?.url?.includes("/api/auth/login")) {
        sessionStorage.removeItem("token");
        toast.error("Session expired. Please login again.");
        if (window.location.pathname !== "/login") {
          window.location.href = "/login";
        }
      }
    }

    // 🚫 AUTHORIZATION ERROR
    else if (status === 403) {
      console.warn("Access denied (403):", error.config?.url);
      toast.error("Access denied. Permission required.");
    }

    // ❌ GENERAL ERROR
    else {
      toast.error(message);
    }

    return Promise.reject(new Error(message));
  },
);

/* =========================
   FORM DATA API (UPLOADS)
   ========================= */
const formApi = axios.create({ baseURL: BASE_URL });

formApi.interceptors.request.use((config) => {
  const token = sessionStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

formApi.interceptors.response.use(
  (response) => {
    const body = response.data;
    if (body && typeof body === "object" && "success" in body) {
      if (body.success === false) {
        return Promise.reject(new Error(body.message || "Operation failed"));
      }
      return "data" in body ? body.data : body;
    }
    return body;
  },
  (error) => {
    const status = error.response ? error.response.status : null;
    if (status === 401) {
      console.warn("Unauthorized (401) - clearing session");
      sessionStorage.removeItem("token");
      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    } else if (status === 403) {
      console.warn("Access denied (403):", error.config?.url);
      toast.error("Access denied. Permission required.");
    }
    const msg = error.response?.data?.message || error.message || "Request failed";
    return Promise.reject(new Error(msg));
  }
);

/* =========================
   AUTH API
   ========================= */
export const authAPI = {
  login: (data) => api.post("/api/auth/login", data),
  register: (data) => api.post("/api/auth/register", data),
  getUser: (email) => api.get("/api/auth/user", { params: { email } }),
  
  // ADMIN
  adminGetAllUsers: (params) => api.get("/api/auth/admin/users", { params }),
  adminDeleteUser: (id) => api.delete(`/api/auth/admin/users/${id}`),
  adminUpdateRole: (id, role) => api.put(`/api/auth/admin/users/${id}/role`, null, { params: { role } }),
};

/* =========================
   USER PROFILE API
   ========================= */
export const userAPI = {
  getProfile: () => api.get("/api/users/profile"),
  updateProfile: (data) => api.put("/api/users/profile", data),
  uploadImage: (file) => {
    const fd = new FormData();
    fd.append("file", file);
    return formApi.post("/api/users/profile/upload", fd);
  },
};

/* =========================
   POLICIES API
   ========================= */
export const policiesAPI = {
  getAll: (params) => api.get("/api/policies", { params }),
  getById: (id) => api.get(`/api/policies/${id}`),
  getMyPolicies: () => api.get("/api/policies/my-policies"),
  purchase: (data) => api.post("/api/policies/purchase", data),
  cancel: (id) => api.put(`/api/policies/cancel/${id}`),
  deleteUserPolicy: (id) => api.delete(`/api/policies/user-policy/${id}`),
  getUserPolicyDetails: (id) => api.get(`/api/policies/user-policy/${id}`),
  getInstallments: (id) => api.get(`/api/policies/user-policy/${id}/installments`),
  payInstallment: (data) => api.post("/api/policies/installment/pay", data),

  // ADMIN
  adminCreate: (data) => api.post("/api/admin/policies", data),
  adminUpdate: (id, d) => api.put(`/api/admin/policies/${id}`, d),
  adminDelete: (id) => api.delete(`/api/admin/policies/${id}`),
  adminExpire: (id) => api.put(`/api/admin/policies/${id}/expire`),
};

/* =========================
   CLAIMS API
   ========================= */
export const claimsAPI = {
  // CUSTOMER
  getMyClaims: () => api.get("/api/claims/my-claims"),
  getStatus: (claimId) => api.get(`/api/claims/status/${claimId}`),
  createDraft: (data) => api.post("/api/claims/draft", data),
  submitClaim: (claimId) => api.put(`/api/claims/submit/${claimId}`),

  // DOCUMENTS
  uploadDocument: (claimId, file) => {
    const fd = new FormData();
    fd.append("claimId", claimId);
    fd.append("file", file);

    return formApi.post("/api/documents/upload", fd, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  getDocumentsByClaimId: (claimId) => api.get(`/api/documents/${claimId}`),

  deleteDocument: (documentId) => api.delete(`/api/documents/${documentId}`),

  verifyDocument: (documentId) =>
    api.put(`/api/documents/${documentId}/verify`),

  rejectDocument: (documentId) =>
    api.put(`/api/documents/${documentId}/reject`),

  // ADMIN
  adminGetAll: (params) => api.get("/api/admin/claims", { params }),

  adminReview: (claimId, action) =>
    api.put(`/api/admin/claims/${claimId}/review`, null, {
      params: { action },
    }),

  viewDocument: (documentId) =>
    api.get(`/api/documents/view/${documentId}`, {
      responseType: "blob",
    }),
};

export default api;
