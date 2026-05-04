import React from 'react'
import { Outlet } from 'react-router-dom'
import CustomerSidebar from '../components/layout/CustomerSidebar'
import Topbar from '../components/layout/Topbar'
import { SidebarProvider, useSidebar } from '../context/SidebarContext'

function Layout() {
  const { collapsed } = useSidebar()
  const mainPadding = collapsed ? 'pl-[72px]' : 'pl-64'

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-950 overflow-hidden">
      <CustomerSidebar />
      <div className={`flex-1 flex flex-col overflow-hidden ${mainPadding} transition-all duration-300`}>
        <Topbar />
        <main className="flex-1 overflow-y-auto p-6 animate-fade-in">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default function CustomerLayout() {
  return (
    <SidebarProvider>
      <Layout />
    </SidebarProvider>
  )
}
