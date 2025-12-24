
'use client';

import React, { useState, useMemo, useCallback, useEffect } from 'react';
import type { User, Role, Lead } from './types';
import { LeadStatus } from './types';
import { mockUsers, leads as mockLeads } from './constants';
import Layout from './components/layout/Layout';
import SalespersonDashboard from './components/dashboard/SalespersonDashboard';
import AdminDashboard from './components/dashboard/AdminDashboard';
import FollowUpList from './components/crm/FollowUpList';
import LeadList from './components/crm/LeadList';
import ChecklistAdmin from './components/checklist/ChecklistAdmin';
import Settings from './components/settings/Settings';
import UserManagement from './components/admin/UserManagement';
import { useLocalStorage } from './hooks/useLocalStorage';

// Mock Auth Context
export const AuthContext = React.createContext<{
  user: User | null;
  users: User[];
  leads: Lead[];
  statuses: string[];
  login: (email: string) => boolean;
  logout: () => void;
  addUser: (user: User) => void;
  updateUser: (user: User) => void;
  deleteUser: (userId: string) => void;
  addLead: (lead: Lead) => void;
  updateLead: (lead: Lead) => void;
  deleteLead: (leadId: string) => void;
  addStatus: (status: string) => void;
  updateStatus: (oldStatus: string, newStatus: string) => void;
  removeStatus: (status: string) => void;
} | null>(null);

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  // Next.js Safe Local Storage Hooks
  const [users, setUsers] = useLocalStorage<User[]>('portal_concursos_users', mockUsers);
  const [leads, setLeads] = useLocalStorage<Lead[]>('portal_concursos_leads', mockLeads);
  const [statuses, setStatuses] = useLocalStorage<string[]>('portal_concursos_statuses', Object.values(LeadStatus));
  const [savedLoginEmail, setSavedLoginEmail] = useLocalStorage<string>('last_login_email', '');

  const [activePage, setActivePage] = useState('dashboard');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isClient, setIsClient] = useState(false);

  // Prevent hydration mismatch by ensuring we only render sensitive content on client
  useEffect(() => {
      setIsClient(true);
      if(savedLoginEmail) setLoginEmail(savedLoginEmail);
  }, [savedLoginEmail]);

  const login = useCallback((email: string): boolean => {
      const userToLogin = users.find(u => u.email.toLowerCase() === email.toLowerCase());
      if (userToLogin) {
        setCurrentUser(userToLogin);
        setActivePage('dashboard');
        setLoginError('');
        setSavedLoginEmail(email); // Save email for next time
        return true;
      }
      setLoginError('E-mail não encontrado ou inválido.');
      return false;
  }, [users, setSavedLoginEmail]);

  const logout = useCallback(() => {
      setCurrentUser(null);
      setActivePage('dashboard');
  }, []);

  const addUser = useCallback((user: User) => {
    setUsers(prev => [...prev, user]);
  }, [setUsers]);

  const updateUser = useCallback((user: User) => {
    setUsers(prev => prev.map(u => u.id === user.id ? user : u));
  }, [setUsers]);

  const deleteUser = useCallback((userId: string) => {
    setUsers(prev => prev.filter(u => u.id !== userId));
  }, [setUsers]);

  const addLead = useCallback((lead: Lead) => {
    setLeads(prev => [lead, ...prev]);
  }, [setLeads]);

  const updateLead = useCallback((updatedLead: Lead) => {
    setLeads(prev => prev.map(lead => lead.id === updatedLead.id ? updatedLead : lead));
  }, [setLeads]);

  const deleteLead = useCallback((leadId: string) => {
    setLeads(prev => prev.filter(l => l.id !== leadId));
  }, [setLeads]);
  
  const addStatus = useCallback((status: string) => {
      setStatuses(prev => {
          if (!prev.includes(status)) return [...prev, status];
          return prev;
      });
  }, [setStatuses]);

  const updateStatus = useCallback((oldStatus: string, newStatus: string) => {
      const trimmedNew = newStatus.trim();
      if (!trimmedNew || trimmedNew === oldStatus) return;
      
      // 1. Update Status List
      setStatuses(prev => {
          if (prev.includes(trimmedNew)) return prev; // Avoid duplicates
          return prev.map(s => s === oldStatus ? trimmedNew : s);
      });

      // 2. Update Leads that were in the old status
      setLeads(prev => prev.map(l => l.status === oldStatus ? { ...l, status: trimmedNew } : l));

      // 3. Migrate WhatsApp Template (Direct localStorage manipulation to avoid complex prop drilling)
      try {
          const WHATSAPP_STATUS_TEMPLATES_KEY = 'whatsappStatusTemplates';
          const storedTemplates = window.localStorage.getItem(WHATSAPP_STATUS_TEMPLATES_KEY);
          if (storedTemplates) {
              const parsed = JSON.parse(storedTemplates);
              if (parsed[oldStatus]) {
                  parsed[trimmedNew] = parsed[oldStatus];
                  delete parsed[oldStatus];
                  window.localStorage.setItem(WHATSAPP_STATUS_TEMPLATES_KEY, JSON.stringify(parsed));
              }
          }
      } catch (e) { console.error('Error migrating templates', e); }

  }, [setStatuses, setLeads]);

  const removeStatus = useCallback((status: string) => {
      setStatuses(prev => prev.filter(s => s !== status));
  }, [setStatuses]);


  const authContextValue = useMemo(() => ({
    user: currentUser,
    users: users,
    leads: leads,
    statuses: statuses,
    login,
    logout,
    addUser,
    updateUser,
    deleteUser,
    addLead,
    updateLead,
    deleteLead,
    addStatus,
    updateStatus,
    removeStatus,
  }), [currentUser, users, leads, statuses, login, logout, addUser, updateUser, deleteUser, addLead, updateLead, deleteLead, addStatus, updateStatus, removeStatus]);

  const handleLoginSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      authContextValue.login(loginEmail);
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const email = e.target.value;
    setLoginEmail(email);
  };
  
  const quickLogin = (role: string) => {
      let targetUser;
      if (role === 'Admin') targetUser = users.find(u => u.role === 'Coordenador Geral');
      else if (role === 'Supervisor') targetUser = users.find(u => u.role === 'Supervisor');
      else targetUser = users.find(u => u.role === 'Vendedor');

      if (targetUser) {
          setLoginEmail(targetUser.email);
          authContextValue.login(targetUser.email);
      }
  };

  const renderContent = () => {
    if (!currentUser) return null;

    const isAdmin = currentUser.role !== 'Vendedor';
    
    switch (activePage) {
      case 'dashboard':
        return isAdmin ? <AdminDashboard /> : <SalespersonDashboard />;
      case 'follow-ups':
        return <FollowUpList />;
      case 'leads':
        return <LeadList />;
      case 'checklist-admin':
        return isAdmin ? <ChecklistAdmin /> : <div className="p-8 text-danger">Acesso Negado</div>;
      case 'settings':
        return isAdmin ? <Settings /> : <div className="p-8 text-danger">Acesso Negado</div>;
      case 'users-admin':
        return isAdmin ? <UserManagement /> : <div className="p-8 text-danger">Acesso Negado</div>;
      default:
        return isAdmin ? <AdminDashboard /> : <SalespersonDashboard />;
    }
  };

  // Avoid flash of content during hydration
  if (!isClient) return null;

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-dark flex items-center justify-center p-4 relative overflow-hidden font-sans">
         {/* Background Ambient Effects */}
         <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-primary/20 rounded-full blur-[150px] animate-pulse"></div>
            <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-red-900/20 rounded-full blur-[150px] animate-pulse" style={{animationDelay: '3s'}}></div>
            {/* Grid Pattern Overlay */}
            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-5 mix-blend-overlay"></div>
         </div>

         {/* Main Glass Card */}
         <div className="relative z-10 w-full max-w-5xl h-auto md:h-[650px] bg-slate-900/60 backdrop-blur-2xl border border-white/10 rounded-3xl shadow-2xl flex flex-col md:flex-row overflow-hidden ring-1 ring-white/5">
            
            {/* Left Side - Brand & Visuals */}
            <div className="hidden md:flex md:w-1/2 flex-col justify-center p-12 relative border-r border-white/5 bg-gradient-to-br from-slate-900/80 to-transparent">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent opacity-50"></div>
                
                <div className="relative z-10">
                    {/* Fallback Robust Logo */}
                    <div className="flex items-center gap-3 mb-8">
                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-red-800 flex items-center justify-center shadow-lg shadow-red-900/50 border border-white/10">
                             <i className="fa-solid fa-book-open text-3xl text-white"></i>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-4xl font-extrabold text-white tracking-tight leading-none">Portal</span>
                            <span className="text-sm font-semibold text-red-400 tracking-widest uppercase">Concursos</span>
                        </div>
                    </div>

                    <h1 className="text-4xl lg:text-5xl font-bold text-white mb-6 tracking-tight leading-tight">
                        Transforme leads em <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-red-600">Aprovados</span>.
                    </h1>
                    
                    <div className="space-y-4 mt-8">
                        <div className="flex items-center text-slate-400">
                            <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center mr-4 border border-white/5">
                                <i className="fa-solid fa-chart-line text-primary"></i>
                            </div>
                            <span>Gestão de Leads Gamificada</span>
                        </div>
                        <div className="flex items-center text-slate-400">
                            <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center mr-4 border border-white/5">
                                <i className="fa-brands fa-whatsapp text-primary"></i>
                            </div>
                            <span>Integração Inteligente</span>
                        </div>
                        <div className="flex items-center text-slate-400">
                            <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center mr-4 border border-white/5">
                                <i className="fa-solid fa-bolt text-primary"></i>
                            </div>
                            <span>Produtividade Máxima</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right Side - Login Form */}
            <div className="w-full md:w-1/2 p-8 md:p-12 flex flex-col justify-center bg-slate-950/40">
                <div className="max-w-sm w-full mx-auto">
                    <div className="text-center md:text-left mb-10">
                         <div className="md:hidden flex justify-center mb-6">
                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-red-800 flex items-center justify-center shadow-lg">
                                 <i className="fa-solid fa-book-open text-xl text-white"></i>
                            </div>
                        </div>
                        <h2 className="text-3xl font-bold text-white mb-2">Bem-vindo</h2>
                        <p className="text-slate-400">Faça login para acessar o CRM.</p>
                    </div>

                    <form onSubmit={handleLoginSubmit} className="space-y-5">
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">E-mail Corporativo</label>
                            <div className="relative group">
                                <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-500 group-focus-within:text-primary transition-colors">
                                    <i className="fa-regular fa-envelope"></i>
                                </span>
                                <input 
                                    type="email"
                                    value={loginEmail}
                                    onChange={handleEmailChange}
                                    placeholder="ex: nome@portalconcursos.com.br"
                                    required
                                    className="w-full pl-11 pr-4 py-3.5 bg-slate-900/50 border border-white/10 rounded-xl focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all outline-none text-white font-medium placeholder:text-slate-600"
                                />
                            </div>
                        </div>

                        {loginError && (
                            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center animate-fade-in">
                                <i className="fa-solid fa-circle-exclamation text-red-400 mr-3"></i>
                                <p className="text-red-400 text-sm font-medium">{loginError}</p>
                            </div>
                        )}

                        <button
                          type="submit"
                          className="w-full bg-gradient-to-r from-primary to-red-800 hover:from-red-500 hover:to-red-700 text-white py-3.5 rounded-xl font-bold text-lg shadow-lg shadow-red-900/30 transition-all duration-300 transform hover:-translate-y-0.5 active:scale-95 border border-white/10 mt-2"
                        >
                          Entrar
                        </button>
                    </form>

                    <div className="mt-10 pt-8 border-t border-white/5">
                        <p className="text-center text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4">Acesso Rápido (Demo)</p>
                        <div className="grid grid-cols-3 gap-3">
                            <button onClick={() => quickLogin('Admin')} className="flex flex-col items-center justify-center p-3 rounded-xl bg-slate-800/40 border border-white/5 hover:bg-slate-700/50 hover:border-primary/30 transition-all group">
                                <i className="fa-solid fa-user-shield text-slate-400 group-hover:text-primary mb-2 transition-colors"></i>
                                <span className="text-[10px] font-medium text-slate-500 group-hover:text-slate-200">Admin</span>
                            </button>
                            <button onClick={() => quickLogin('Supervisor')} className="flex flex-col items-center justify-center p-3 rounded-xl bg-slate-800/40 border border-white/5 hover:bg-slate-700/50 hover:border-blue-500/30 transition-all group">
                                <i className="fa-solid fa-user-tie text-slate-400 group-hover:text-blue-400 mb-2 transition-colors"></i>
                                <span className="text-[10px] font-medium text-slate-500 group-hover:text-slate-200">Sup.</span>
                            </button>
                            <button onClick={() => quickLogin('Vendedor')} className="flex flex-col items-center justify-center p-3 rounded-xl bg-slate-800/40 border border-white/5 hover:bg-slate-700/50 hover:border-green-500/30 transition-all group">
                                <i className="fa-solid fa-headset text-slate-400 group-hover:text-green-400 mb-2 transition-colors"></i>
                                <span className="text-[10px] font-medium text-slate-500 group-hover:text-slate-200">Vend.</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
         </div>
         
         <div className="absolute bottom-4 text-slate-600 text-xs text-center w-full">
            &copy; 2024 Portal Concursos • CRM v3.0
         </div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={authContextValue}>
      <Layout activePage={activePage} setActivePage={setActivePage}>
        {renderContent()}
      </Layout>
    </AuthContext.Provider>
  );
};

export default App;
