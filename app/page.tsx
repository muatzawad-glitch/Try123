"use client"

import { Toaster } from "@/components/ui/toaster"
import { Toaster as Sonner } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { AppProvider } from "@/contexts/AppContext"
import { Layout } from "../src/components/Layout"
import Dashboard from "../src/pages/Dashboard"

const queryClient = new QueryClient()

export default function Home() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AppProvider>
          <Toaster />
          <Sonner />
          <Layout>
            <Dashboard />
          </Layout>
        </AppProvider>
      </TooltipProvider>
    </QueryClientProvider>
  )
}
