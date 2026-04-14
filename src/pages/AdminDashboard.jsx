import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, User, Shield, Search, ArrowLeft, RefreshCw, Terminal } from 'lucide-react';
import { Link } from 'react-router-dom';

const AdminDashboard = () => {
  const REGISTRATION_LIMIT = 100;
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  // Simple auth gate for mock purposes
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  const fetchRegistrations = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/registrations');
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch registrations');
      }
      
      setRegistrations(data || []);
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchRegistrations();
    }
  }, [isAuthenticated]);

  const handleLogin = (e) => {
    e.preventDefault();
    setAuthError('');

    const normalizedEmail = email.trim().toLowerCase();
    const expectedEmail = 'mystnaaz@gmail.com';
    const expectedPassword = 'nazil123';

    if (normalizedEmail === expectedEmail && password === expectedPassword) {
      setIsAuthenticated(true);
    } else {
      setAuthError('Invalid credentials');
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-8 w-full max-w-sm text-center">
          <Terminal className="w-12 h-12 text-neon-green mx-auto mb-4" />
          <h2 className="text-2xl font-orbitron text-neon-green mb-6 uppercase tracking-widest">Admin Auth</h2>
          <form onSubmit={handleLogin} className="space-y-4">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-field text-center font-orbitron tracking-widest"
              placeholder="EMAIL"
              autoComplete="username"
              required
            />
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input-field text-center font-orbitron tracking-widest"
              placeholder="PASSWORD"
              autoComplete="current-password"
              required
            />
            <button type="submit" className="neon-button w-full">Access Data</button>
          </form>
          {authError && (
            <div className="mt-4 text-sm text-red-300 font-inter">
              {authError}
            </div>
          )}
          <Link to="/" className="inline-block mt-4 text-xs text-gray-400 hover:text-neon-green font-orbitron tracking-wider">
            &lt; Return to Base
          </Link>
        </motion.div>
      </div>
    );
  }

  // Calculating KPIs
  const totalSolo = registrations.filter(r => r.registration_type === 'Solo').length;
  const totalParticipants = registrations.length;
  const limitExceeded = totalParticipants >= REGISTRATION_LIMIT;
  const slotsLeft = Math.max(0, REGISTRATION_LIMIT - totalParticipants);

  // Filtering System
  const filteredData = registrations.filter(r => 
    r.lead_name?.toLowerCase().includes(search.toLowerCase()) || 
    r.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen p-4 sm:p-8 relative">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
          <div>
            <Link to="/" className="inline-flex items-center gap-2 text-neon-green hover:text-white transition-colors font-orbitron text-sm mb-2 uppercase tracking-widest">
              <ArrowLeft className="w-4 h-4" /> Exit Terminal
            </Link>
            <h1 className="text-3xl font-black font-orbitron neon-text uppercase tracking-widest flex items-center gap-3">
              <Shield className="w-8 h-8" /> Data Core
            </h1>
          </div>
          <button 
            onClick={fetchRegistrations}
            className="neon-button px-4 py-2 flex items-center gap-2 text-sm"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="glass-card p-6 flex items-center gap-4">
            <div className="p-4 bg-neon-green/10 rounded-full border border-neon-green/30 text-neon-green"><User /></div>
            <div>
              <p className="text-gray-400 font-orbitron text-xs uppercase tracking-widest">Total Solo</p>
              <p className="text-4xl font-bold font-inter text-white">{totalSolo}</p>
            </div>
          </motion.div>
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className={`glass-card p-6 flex items-center gap-4 ${limitExceeded ? 'border-red-500/50 shadow-[0_0_22px_rgba(239,68,68,0.25)]' : ''}`}
          >
            <div className={`p-4 rounded-full border ${limitExceeded ? 'bg-red-500/10 border-red-500/40 text-red-300' : 'bg-neon-green/10 border-neon-green/30 text-neon-green'}`}>
              <Terminal />
            </div>
            <div>
              <p className="text-gray-400 font-orbitron text-xs uppercase tracking-widest">Total Entries</p>
              <p className="text-4xl font-bold font-inter text-white">{totalParticipants}</p>
              <div className="mt-2 text-xs text-gray-400 font-inter">
                Slots left: <span className="text-neon-green font-semibold">{slotsLeft}</span> / {REGISTRATION_LIMIT}
              </div>
              {limitExceeded && (
                <div className="mt-2 inline-flex items-center px-2 py-1 rounded border border-red-500/40 bg-red-500/10 text-xs text-red-200 font-inter">
                  Limit Exceeded
                </div>
              )}
            </div>
          </motion.div>
        </div>

        {/* Data Table */}
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 }} className="glass-card overflow-hidden">
          <div className="p-6 border-b border-neon-green/20 flex flex-col sm:flex-row justify-between items-center gap-4">
            <h3 className="font-orbitron text-xl text-white uppercase tracking-wider">Registration Logs</h3>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neon-green" />
              <input 
                type="text" 
                placeholder="Search logs..." 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="input-field pl-10 py-2 text-sm touch-target"
              />
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-neon-green/10 border-b border-neon-green/20">
                  <th className="p-4 font-orbitron text-neon-green text-xs uppercase tracking-widest">Identifier</th>
                  <th className="p-4 font-orbitron text-neon-green text-xs uppercase tracking-widest">Type</th>
                  <th className="p-4 font-orbitron text-neon-green text-xs uppercase tracking-widest">Contact</th>
                  <th className="p-4 font-orbitron text-neon-green text-xs uppercase tracking-widest">Status / Role</th>
                  <th className="p-4 font-orbitron text-neon-green text-xs uppercase tracking-widest">Socials</th>
                </tr>
              </thead>
              <tbody className="font-inter text-sm divide-y divide-neon-green/10">
                {loading ? (
                  <tr>
                    <td colSpan="5" className="p-8 text-center text-gray-500">
                      <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-neon-green" />
                      Decrypting Logs...
                    </td>
                  </tr>
                ) : filteredData.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="p-8 text-center text-gray-500">No logs found.</td>
                  </tr>
                ) : (
                  filteredData.map((reg, index) => (
                    <motion.tr 
                      initial={{ opacity: 0, x: -20 }} 
                      animate={{ opacity: 1, x: 0 }} 
                      transition={{ delay: index * 0.05 }}
                      key={reg.id} 
                      className="hover:bg-neon-green/5 transition-colors"
                    >
                      <td className="p-4">
                        <div className="font-bold text-white">{reg.lead_name}</div>
                      </td>
                      <td className="p-4">
                        <span className={`px-2 py-1 rounded text-xs border ${reg.registration_type === 'Solo' ? 'border-blue-500/50 text-blue-400 bg-blue-500/10' : 'border-purple-500/50 text-purple-400 bg-purple-500/10'}`}>
                          {reg.registration_type}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="text-gray-300">{reg.email}</div>
                        <div className="text-xs text-gray-500">{reg.phone}</div>
                      </td>
                      <td className="p-4">
                        <div className="text-gray-300">{reg.status}</div>
                        {reg.course && <div className="text-xs text-gray-500">{reg.course}</div>}
                        {reg.company_name && <div className="text-xs text-gray-500">{reg.job_role} @ {reg.company_name}</div>}
                      </td>
                      <td className="p-4">
                        <div className="flex gap-2">
                          {reg.instagram ? <span className="text-xs text-neon-green/80 border border-neon-green/30 px-2 py-1 rounded">IG</span> : <span className="text-xs text-gray-700">-</span>}
                          {reg.linkedin ? <span className="text-xs text-neon-green/80 border border-neon-green/30 px-2 py-1 rounded">IN</span> : <span className="text-xs text-gray-700">-</span>}
                        </div>
                      </td>
                    </motion.tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default AdminDashboard;
