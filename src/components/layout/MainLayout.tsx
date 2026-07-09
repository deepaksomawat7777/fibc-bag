import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Menu, 
  ChevronLeft, 
  LayoutDashboard, 
  Boxes, 
  Settings, 
  HelpCircle, 
  Bell, 
  User, 
  Sparkles 
} from 'lucide-react';

interface MainLayoutProps {
  children: React.ReactNode;
}

export const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', active: true },
    { icon: Boxes, label: '3D Workspace', active: false },
    { icon: Settings, label: 'Settings', active: false },
    { icon: HelpCircle, label: 'Help & Docs', active: false },
  ];

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-950 text-slate-100 font-sans">
      {/* Sidebar Section */}
      <motion.aside
        initial={{ width: 256 }}
        animate={{ width: isSidebarOpen ? 256 : 80 }}
        transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1.0] }}
        className="relative flex flex-col h-full bg-slate-900/50 backdrop-blur-xl border-r border-slate-800/80 z-20 flex-shrink-0"
      >
        {/* Sidebar Header / Logo */}
        <div className="flex items-center justify-between p-5 border-b border-slate-850 h-16">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-indigo-650 text-white shadow-lg shadow-indigo-500/30">
              <Sparkles size={18} className="animate-pulse" />
            </div>
            <AnimatePresence>
              {isSidebarOpen && (
                <motion.span
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2 }}
                  className="font-semibold text-lg bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent whitespace-nowrap"
                >
                  Antigravity Space
                </motion.span>
              )}
            </AnimatePresence>
          </div>
          {isSidebarOpen && (
            <button
              onClick={() => setIsSidebarOpen(false)}
              className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors hidden md:block"
              aria-label="Collapse sidebar"
            >
              <ChevronLeft size={16} />
            </button>
          )}
        </div>

        {/* Sidebar Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto">
          {menuItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <button
                key={index}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group relative ${
                  item.active
                    ? 'bg-indigo-600/15 border border-indigo-500/20 text-indigo-400'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-850/50'
                }`}
              >
                <div className={`p-1.5 rounded-lg ${item.active ? 'bg-indigo-500/10' : 'group-hover:bg-slate-800'} transition-colors`}>
                  <Icon size={18} />
                </div>
                <AnimatePresence>
                  {isSidebarOpen && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="font-medium text-sm whitespace-nowrap"
                    >
                      {item.label}
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-slate-850 bg-slate-900/20">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
              <User size={18} />
            </div>
            {isSidebarOpen && (
              <div className="flex flex-col overflow-hidden">
                <span className="font-medium text-sm text-slate-200 truncate">Antigravity User</span>
                <span className="text-xs text-slate-500 truncate">operator@antigravity.ai</span>
              </div>
            )}
          </div>
        </div>
      </motion.aside>

      {/* Main Panel Section */}
      <div className="flex flex-col flex-1 h-full min-w-0 overflow-hidden">
        {/* Header */}
        <header className="flex items-center justify-between px-6 border-b border-slate-850 bg-slate-950/80 backdrop-blur-md z-10 h-16">
          <div className="flex items-center gap-4">
            {!isSidebarOpen && (
              <button
                onClick={() => setIsSidebarOpen(true)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-900 border border-slate-800 transition-colors"
                aria-label="Expand sidebar"
              >
                <Menu size={18} />
              </button>
            )}
            <h2 className="text-lg font-medium text-slate-200">System Workspace</h2>
          </div>

          <div className="flex items-center gap-3">
            {/* Status indicator */}
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/20 text-emerald-400 text-xs font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              Live Systems
            </div>

            {/* Notification button */}
            <button className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-900 border border-slate-850 hover:border-slate-800 transition-all">
              <Bell size={18} />
            </button>
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto p-6 relative">
          <div className="max-w-7xl mx-auto h-full flex flex-col">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};
