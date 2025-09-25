import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { HashRouter, Route, Routes, NavLink } from "react-router-dom";
import { useState } from "react";
import JobsPage from "./pages/JobsPage";
import JobDetailPage from "./pages/JobDetailPage";
import CandidatesPage from "./pages/CandidatesPage";
import CandidateDetailPage from "./pages/CandidateDetailPage";
import CandidatesKanbanPage from "./pages/CandidatesKanbanPage";
import AssessmentBuilderPage from "./pages/AssessmentBuilderPage";
import AssessmentRunPage from "./pages/AssessmentRunPage";
import { ToastProvider } from "./ui/Toaster";
import WelcomePage from "./pages/WelcomePage";
import "./App.css";

const qc = new QueryClient({
    defaultOptions: {
        queries: {
            retry: 1,
        },
        mutations: {
            retry: 0,
        }
    }
});

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  return (
    <QueryClientProvider client={qc}>
      <ToastProvider>
        <HashRouter>
          <div style={{ display: 'flex', minHeight: '100vh', position: 'relative' }}>
            {/* Hamburger for mobile */}
            <button
              onClick={() => setSidebarOpen(v => !v)}
              className="sidebar-hamburger"
              style={{ width: 24, height: 24, minWidth: 24, minHeight: 24 }}
            >
              <span style={{ fontWeight: 900, letterSpacing: 1, fontSize: 16 }}>&#9776;</span>
            </button>
            {/* Sidebar overlay for mobile */}
            {/* Overlay for mobile sidebar */}
            <div
              className="sidebar-overlay"
              style={{ display: sidebarOpen ? 'block' : 'none' }}
              onClick={() => setSidebarOpen(false)}
            />
            <div
              className={`sidebar-glass${sidebarOpen ? '' : ' closed'}`}
            >
              {/* Close button for mobile sidebar */}
              <button
                onClick={() => setSidebarOpen(false)}
                className="sidebar-close-btn"
                aria-label="Close sidebar"
              >
                &times;
              </button>
              <h3 style={{
                color: '#22c55e',
                fontWeight: 800,
                fontSize: 28,
                margin: '32px 0 24px 0',
                letterSpacing: 1.2,
                textShadow: '0 2px 12px #22c55e33',
                transition: 'color 0.2s',
              }}>TalentFlow</h3>
              <nav style={{ display: 'grid', gap: 16, width: '100%', alignItems: 'center' }}>
                <NavLink 
                  to="/" 
                  end 
                  style={({ isActive }) => ({
                    color: isActive ? '#fff' : '#cbd5e1',
                    background: isActive ? 'linear-gradient(90deg, #22c55e 0%, #16a34a 100%)' : 'transparent',
                    fontWeight: 700,
                    fontSize: 18,
                    padding: '12px 0',
                    borderRadius: 12,
                    margin: '0 24px',
                    textAlign: 'center',
                    textDecoration: 'none',
                    boxShadow: isActive ? '0 2px 12px #22c55e33' : 'none',
                    transition: 'all 0.18s cubic-bezier(.4,2,.6,1)',
                    position: 'relative',
                    overflow: 'hidden',
                  })}
                  onClick={() => setSidebarOpen(false)}
                >Home</NavLink>
                <NavLink 
                  to="/jobs" 
                  style={({ isActive }) => ({
                    color: isActive ? '#fff' : '#cbd5e1',
                    background: isActive ? 'linear-gradient(90deg, #22c55e 0%, #16a34a 100%)' : 'transparent',
                    fontWeight: 700,
                    fontSize: 18,
                    padding: '12px 0',
                    borderRadius: 12,
                    margin: '0 24px',
                    textAlign: 'center',
                    textDecoration: 'none',
                    boxShadow: isActive ? '0 2px 12px #22c55e33' : 'none',
                    transition: 'all 0.18s cubic-bezier(.4,2,.6,1)',
                    position: 'relative',
                    overflow: 'hidden',
                  })}
                  onClick={() => setSidebarOpen(false)}
                >Jobs</NavLink>
                <NavLink 
                  to="/candidates" 
                  style={({ isActive }) => ({
                    color: isActive ? '#fff' : '#cbd5e1',
                    background: isActive ? 'linear-gradient(90deg, #22c55e 0%, #16a34a 100%)' : 'transparent',
                    fontWeight: 700,
                    fontSize: 18,
                    padding: '12px 0',
                    borderRadius: 12,
                    margin: '0 24px',
                    textAlign: 'center',
                    textDecoration: 'none',
                    boxShadow: isActive ? '0 2px 12px #22c55e33' : 'none',
                    transition: 'all 0.18s cubic-bezier(.4,2,.6,1)',
                    position: 'relative',
                    overflow: 'hidden',
                  })}
                  onClick={() => setSidebarOpen(false)}
                >Candidates</NavLink>
                <NavLink 
                  to="/assessments/1" 
                  style={({ isActive }) => ({
                    color: isActive ? '#fff' : '#cbd5e1',
                    background: isActive ? 'linear-gradient(90deg, #22c55e 0%, #16a34a 100%)' : 'transparent',
                    fontWeight: 700,
                    fontSize: 18,
                    padding: '12px 0',
                    borderRadius: 12,
                    margin: '0 24px',
                    textAlign: 'center',
                    textDecoration: 'none',
                    boxShadow: isActive ? '0 2px 12px #22c55e33' : 'none',
                    transition: 'all 0.18s cubic-bezier(.4,2,.6,1)',
                    position: 'relative',
                    overflow: 'hidden',
                  })}
                  onClick={() => setSidebarOpen(false)}
                >Assessments</NavLink>
              </nav>
            </div>
            {/* Main content, with left margin for sidebar on desktop */}
            <main style={{ flex: 1, marginLeft: 220, width: '100%', transition: 'margin-left 0.28s cubic-bezier(.4,2,.6,1)' }}>
              <Routes>
                <Route path="/" element={<WelcomePage />} />
                <Route path="/jobs" element={<JobsPage />} />
                <Route path="/jobs/:jobId" element={<JobDetailPage />} />
                <Route path="/candidates" element={<CandidatesPage />} />
                <Route path="/candidates/:id" element={<CandidateDetailPage />} />
                <Route path="/kanban" element={<CandidatesKanbanPage />} />
                <Route path="/assessments/:jobId" element={<AssessmentBuilderPage />} />
                <Route path="/assessments/:jobId/run/:candidateId" element={<AssessmentRunPage />} />
              </Routes>
            </main>
            {/* Responsive styles */}
            <style>{`
              @media (max-width: 700px) {
                main {
                  margin-left: 0 !important;
                }
                div[style*='position: fixed'][style*='width: 220px'] {
                  left: ${sidebarOpen ? 0 : '-260px'} !important;
                }
                button[style*='position: fixed'] {
                  display: flex !important;
                }
                div[style*='position: fixed'][style*='width: 100vw'] {
                  display: block !important;
                }
              }
              @media (min-width: 701px) {
                button[style*='position: fixed'] {
                  display: none !important;
                }
                div[style*='position: fixed'][style*='width: 220px'] {
                  left: 0 !important;
                  box-shadow: 2px 0 16px #0003 !important;
                }
                div[style*='position: fixed'][style*='width: 100vw'] {
                  display: none !important;
                }
              }
            `}</style>
          </div>
        </HashRouter>
      </ToastProvider>
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}
