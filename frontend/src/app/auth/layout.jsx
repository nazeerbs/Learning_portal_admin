import React, { useState } from 'react';
import { Menu, X, Home, Users, Settings } from 'lucide-react';

const Sidebar = ({ isSidebarOpen, onLinkClick }) => {
  return (
    <aside
      className={`
        fixed inset-y-0 left-0 z-40 transform 
        transition-transform duration-300 ease-in-out
        w-64 bg-[var(--sidebar-bg)] border-r border-[var(--border)]
        shadow-xl md:shadow-none md:static md:translate-x-0
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}
    >
      <div className="p-4 flex flex-col h-full">
        <h2 className="text-xl font-bold mb-6 text-[var(--primary)]">App Menu</h2>
        <nav className="space-y-2">
          <SidebarItem icon={Home} label="Dashboard" onClick={onLinkClick} />
          <SidebarItem icon={Users} label="Users" onClick={onLinkClick} />
          <SidebarItem icon={Settings} label="Settings" onClick={onLinkClick} />
        </nav>
        <div className="mt-auto pt-4 border-t border-[var(--border)] text-sm opacity-60">
          <p>Version 1.0.0</p>
        </div>
      </div>
    </aside>
  );
};

const SidebarItem = ({ icon: Icon, label, onClick }) => (
  <a 
    href="#" 
    onClick={onClick}
    className="flex items-center space-x-3 p-3 rounded-lg text-[var(--foreground)] hover:bg-[var(--panel-2)] transition duration-150"
  >
    <Icon className="w-5 h-5" />
    <span className="font-medium">{label}</span>
  </a>
);

const Header = ({ onMenuClick, isSidebarOpen }) => {
  return (
    <header className="flex items-center justify-between p-4 h-16 bg-[var(--navbar-bg)] border-b border-[var(--border)] flex-shrink-0 shadow-sm">
      <div className="flex items-center space-x-4">
        <button
          onClick={onMenuClick}
          className="md:hidden text-[var(--foreground)] hover:text-[var(--primary)] transition p-1 rounded-md"
          aria-label="Toggle navigation menu"
        >
          {isSidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
        <h1 className="text-xl font-extrabold text-[var(--primary)] tracking-wide">
          ProApp
        </h1>
      </div>
      <div className="flex items-center space-x-4">
        <div className="w-8 h-8 rounded-full bg-[var(--panel-2)] border border-[var(--border)] flex items-center justify-center font-semibold text-sm">
          JD
        </div>
      </div>
    </header>
  );
};

// Renamed the main component to AppLayout and accepts children
const AppLayout = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setIsSidebarOpen(prev => !prev);
  };
  
  const closeSidebar = () => {
    setIsSidebarOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--background)] text-[var(--foreground)]">
      <Header onMenuClick={toggleSidebar} isSidebarOpen={isSidebarOpen} />

      <div className="flex flex-1 w-full relative">

        <div className="hidden md:block">
            <Sidebar isSidebarOpen={true} />
        </div>
        
        <div className='md:hidden'>
            <Sidebar isSidebarOpen={isSidebarOpen} onLinkClick={closeSidebar} />
            
            {isSidebarOpen && (
                <div 
                    className="fixed inset-0 bg-black bg-opacity-50 z-30" 
                    onClick={toggleSidebar}
                    role="button" 
                    tabIndex={0}
                    aria-label="Close menu"
                />
            )}
        </div>


        <main
          className="flex-1 overflow-y-auto bg-[var(--background)] p-0 m-0"
        >
            {/* The responsive padding wrapper now contains the children prop */}
            <div className="p-4 sm:p-6 md:p-8">
                {children}
            </div>
        </main>
      </div>
    </div>
  );
};

export default AppLayout;
