import { Routes, Route } from 'react-router-dom';
import RegistrationForm from './pages/RegistrationForm';
import AdminDashboard from './pages/AdminDashboard';
import NeonCursor from './components/NeonCursor';

function App() {
  return (
    <div className="min-h-screen bg-black overflow-hidden relative">
      {/* Background Matrix/Cyberpunk Effect Elements */}
      <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-neon-green/5 via-black to-black object-cover opacity-50" />
      <div className="absolute top-0 right-0 w-1/3 h-1/3 bg-neon-green/10 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-1/3 h-1/3 bg-neon-green/10 blur-[120px] rounded-full pointer-events-none" />

      {/* Main Content */}
      <main className="relative z-10 w-full min-h-screen">
        <NeonCursor />
        <Routes>
          <Route path="/" element={<RegistrationForm />} />
          <Route path="/admin" element={<AdminDashboard />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
