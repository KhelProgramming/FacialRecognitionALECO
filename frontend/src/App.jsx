import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './features/auth/LoginPage';
import { ProtectedRoute } from './features/auth/components/ProtectedRoute';
import { DashboardLayout } from './features/dashboard/DashboardLayout';

// Import our distinct views
import MonitoringView from './features/monitoring/MonitoringView';
import RegistrationView from './features/registration/RegistrationView';
import AttendanceLedgerView from './features/ledger/AttendanceLedgerView';
// --- NEW: Import the Employee Ledger View ---
import EmployeeLedgerView from './features/management/EmployeeLedgerView'; 
import PersonnelStatusView from './features/status/PersonnelStatusView';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Login Route */}
        <Route path="/" element={<LoginPage />} />

        {/* Protected Route 1: The Main Monitoring Hub */}
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute>
              <DashboardLayout>
                <MonitoringView />
              </DashboardLayout>
            </ProtectedRoute>
          } 
        />

        {/* Protected Route 2: The Master Attendance Ledger */}
        <Route 
          path="/dashboard/ledger" 
          element={
            <ProtectedRoute>
              <DashboardLayout>
                <AttendanceLedgerView />
              </DashboardLayout>
            </ProtectedRoute>
          } 
        />

        {/* Protected Route 3: The Registration Page */}
        <Route 
          path="/dashboard/register" 
          element={
            <ProtectedRoute>
              <DashboardLayout>
                <RegistrationView />
              </DashboardLayout>
            </ProtectedRoute>
          } 
        />

        {/* --- NEW: Protected Route 4: The Employee Management Ledger --- */}
        <Route 
          path="/dashboard/employees" 
          element={
            <ProtectedRoute>
              <DashboardLayout>
                <EmployeeLedgerView />
              </DashboardLayout>
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/dashboard/status" 
          element={
            <ProtectedRoute>
              <DashboardLayout>
                <PersonnelStatusView />
              </DashboardLayout>
            </ProtectedRoute>
          } 
        />

        {/* Catch-all: Send unknown URLs back to login */}
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
