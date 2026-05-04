# SmartSure Frontend

A production-ready React (Vite) frontend for the SmartSure Insurance Management System — a microservices-based platform built with Spring Boot.

## 🚀 Quick Start

```bash
cd smartsure
npm install
npm run dev
```

Open http://localhost:5173

## 🔧 Configuration

Backend API Gateway is expected at `http://localhost:9091`. To change this, edit:

```js
// src/services/api.js
const BASE_URL = 'http://localhost:9091'
```

## 📁 Project Structure

```
src/
├── components/
│   ├── common/       # Reusable: Modal, Spinner, Skeleton, EmptyState
│   └── layout/       # Sidebar, Topbar
├── context/          # AuthContext, ThemeContext
├── layouts/          # AppLayout (sidebar + topbar wrapper)
├── pages/
│   ├── auth/         # LoginPage, RegisterPage
│   ├── dashboard/    # DashboardPage (stats + charts)
│   ├── policies/     # PoliciesPage, MyPoliciesPage
│   ├── claims/       # ClaimsPage (upload + status tracking)
│   └── admin/        # AdminPage (users, policies, claims management)
├── routes/           # PrivateRoute, AdminRoute, GuestRoute
├── services/         # api.js (Axios with JWT interceptors)
└── utils/            # helpers.js (formatting, badge utilities)
```

## 🔐 Auth Flow

1. User logs in via `POST /api/auth/login`
2. JWT token stored in `localStorage`
3. Axios interceptor attaches `Authorization: Bearer <token>` to every request
4. On 401 — token cleared, user redirected to `/login`
5. Role-based routing: `ADMIN` role can access `/admin`

## 📡 API Endpoints Used

| Service       | Endpoint                              | Method |
|---------------|---------------------------------------|--------|
| Auth          | `/api/auth/login`                     | POST   |
| Auth          | `/api/auth/register`                  | POST   |
| Auth          | `/api/auth/user`                      | GET    |
| Auth          | `/api/auth/getAllUsers`               | GET    |
| Policies      | `/api/policies`                       | GET    |
| Policies      | `/api/policies/my-policies`           | GET    |
| Policies      | `/api/policies/purchase/{id}`         | POST   |
| Admin Policy  | `/api/admin/policies`                 | POST   |
| Admin Policy  | `/api/admin/policies/{id}`            | PUT    |
| Admin Policy  | `/api/admin/policies/{id}`            | DELETE |
| Documents     | `/api/documents/upload`               | POST   |
| Documents     | `/api/documents/{claimId}`            | GET    |
| Admin Claims  | `/api/admin/claims`                   | GET    |
| Admin Claims  | `/api/admin/claims/{claimId}/review`  | PUT    |

## ✨ Features

- **Auth**: Login, Register, JWT, protected routes, role-based access
- **Dashboard**: Stats cards, area chart (trends), pie chart (claim status)
- **Policies**: Browse all policies in card grid, "Buy Policy" flow, detail modal
- **My Policies**: View purchased policies with status and expiry
- **Claims**: Upload documents (multipart), view claim status with timeline
- **Admin**: Tabbed panel — manage users, edit/delete policies, approve/reject claims
- **Dark Mode**: Full dark mode with system preference detection
- **Toasts**: Success/error notifications for all actions
- **Responsive**: Mobile + desktop layouts

## 🎨 Tech Stack

- **React 18** + **Vite 5**
- **React Router DOM 6** — client-side routing
- **Axios** — HTTP client with interceptors
- **Tailwind CSS 3** — utility-first styling
- **Recharts** — charts and data visualization
- **react-hot-toast** — notifications
- **lucide-react** — icons
- **Context API** — auth + theme state
