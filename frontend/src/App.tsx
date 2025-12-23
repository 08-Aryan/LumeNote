import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Login from '@/pages/Login';
import LandingPage from '@/pages/LandingPage';
import Dashboard from '@/pages/Dashboard';
import AppLayout from '@/components/AppLayout';
import GlobalLayout from '@/layouts/GlobalLayout';
import ProtectedLayout from '@/layouts/ProtectedLayout';
import Workspace from '@/pages/Workspace';
import Profile from '@/pages/Profile';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import ErrorBoundary from '@/components/ErrorBoundary';

const queryClient = new QueryClient();

function App() {
  console.log('Rendering App component');
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <Routes>
            <Route element={<GlobalLayout />}>
              {/* Public Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<Login />} />

              {/* Protected Routes */}
              <Route element={<ProtectedLayout />}>
                {/* AppLayout contains the Sidebar */}
                <Route element={<AppLayout />}>
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/book/:bookId" element={<Workspace />} />
                  <Route path="/profile" element={<Profile />} />
                </Route>
              </Route>
            </Route>
          </Routes>
        </BrowserRouter>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
