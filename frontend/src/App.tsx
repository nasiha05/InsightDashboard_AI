import { Navigate, Route, Routes } from "react-router-dom"

import { AppShell } from "@/components/layout/app-shell"
import { AIInsightsPage } from "@/pages/ai-insights"
import { DashboardPage } from "@/pages/dashboard"
import { DataExplorerPage } from "@/pages/data-explorer"
import { LoginPage } from "@/pages/login"
import { ReportsPage } from "@/pages/reports"
import { SettingsPage } from "@/pages/settings"
import { UploadDatasetPage } from "@/pages/upload-dataset"
import { ChartsPage } from "@/pages/charts"

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<AppShell />}>
        <Route index element={<DashboardPage />} />
        <Route path="upload" element={<UploadDatasetPage />} />
        <Route path="explorer" element={<DataExplorerPage />} />
        <Route path="charts" element={<ChartsPage />} />
        <Route path="insights" element={<AIInsightsPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
