/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import AppShell from './components/layout/AppShell';
import UploadPage from './pages/UploadPage';
import ExtractPage from './pages/ExtractPage';
import PlanPage from './pages/PlanPage';
import VerifyPage from './pages/VerifyPage';
import DashboardPage from './pages/DashboardPage';
import CaseRegistryPage from './pages/CaseRegistryPage';
import LimitationCalculatorPage from './pages/LimitationCalculatorPage';
import ExportRecordsPage from './pages/ExportRecordsPage';

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/upload" replace />} />
        <Route element={<AppShell />}>
          <Route path="/upload" element={<UploadPage />} />
          <Route path="/extract" element={<ExtractPage />} />
          <Route path="/plan" element={<PlanPage />} />
          <Route path="/verify" element={<VerifyPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/registry" element={<CaseRegistryPage />} />
          <Route path="/calculator" element={<LimitationCalculatorPage />} />
          <Route path="/export" element={<ExportRecordsPage />} />
        </Route>
      </Routes>
    </Router>
  );
}
