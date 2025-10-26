import React, { useState } from 'react';
import { Menu, X, Home, Users, Settings } from 'lucide-react';

// --- Placeholder Components (Required for a single-file runnable example) ---

// Sidebar: Uses responsive classes to hide on small screens
const Sidebar = ({ isSidebarOpen }) => {
  // Mobile: Fixed position, full height, z-index high for overlay effect
  // Desktop: Static width, visible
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
          <SidebarItem icon={Home} label="Dashboard" />
          <SidebarItem icon={Users} label="Users" />
          <SidebarItem icon={Settings} label="Settings" />
        </nav>
        <div className="mt-auto pt-4 border-t border-[var(--border)] text-sm opacity-60">
          <p>Version 1.0.0</p>
        </div>
      </div>
    </aside>
  );
};

const SidebarItem = ({ icon: Icon, label }) => (
  <a href="#" className="flex items-center space-x-3 p-3 rounded-lg text-[var(--foreground)] hover:bg-[var(--panel-2)] transition duration-150">
    <Icon className="w-5 h-5" />
    <span className="font-medium">{label}</span>
  </a>
);

// Header: Includes the mobile toggle button
const Header = ({ onMenuClick }) => {
  return (
    <header className="flex items-center justify-between p-4 h-16 bg-[var(--navbar-bg)] border-b border-[var(--border)] flex-shrink-0 shadow-sm">
      <div className="flex items-center space-x-4">
        {/* Mobile menu button (hidden on desktop) */}
        <button
          onClick={onMenuClick}
          className="md:hidden text-[var(--foreground)] hover:text-[var(--primary)] transition p-1 rounded-md"
          aria-label="Toggle navigation menu"
        >
          <Menu className="w-6 h-6" />
        </button>
        <h1 className="text-xl font-extrabold text-[var(--primary)] tracking-wide">
          ProApp
        </h1>
      </div>
      <div className="flex items-center space-x-4">
        {/* Placeholder for user profile or notifications */}
        <div className="w-8 h-8 rounded-full bg-[var(--panel-2)] border border-[var(--border)] flex items-center justify-center font-semibold text-sm">
          JD
        </div>
      </div>
    </header>
  );
};

// MainContent placeholder for the 'children' prop
const MainContent = () => (
    <div className="p-8">
        <h2 className="text-3xl font-bold mb-4">Welcome Back!</h2>
        <p className="mb-6 text-opacity-75">This is the main content area. On smaller screens, the sidebar is hidden and accessed via the top-left menu button.</p>
        
        {/* Example card using the new theme variables */}
        <div className="bg-[var(--panel)] p-6 rounded-xl shadow-lg border border-[var(--border)]">
            <h3 className="text-xl font-semibold mb-2">Data Summary</h3>
            <p className="text-sm">Using the soothing and color-blind friendly Teal/Cyan (`var(--primary)`) and Amber/Gold (`var(--primary-accent)`) colors.</p>
            <div className="mt-4 flex space-x-4">
                <button className="bg-[var(--primary)] text-white px-4 py-2 rounded-lg font-semibold shadow-md hover:bg-[var(--primary-600)] transition duration-150">
                    Primary Action
                </button>
                <button className="bg-[var(--primary-accent)] text-[var(--foreground)] px-4 py-2 rounded-lg font-semibold shadow-md hover:opacity-90 transition duration-150">
                    Accent Button
                </button>
            </div>
        </div>
    </div>
);


// --- Refactored App Layout Component (now the default export) ---

const App = () => {
  // State to manage mobile sidebar visibility (Drawer pattern)
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setIsSidebarOpen(prev => !prev);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--background)] text-[var(--foreground)]">
      {/* 1. Header (Fixed at the top) */}
      <Header onMenuClick={toggleSidebar} />

      {/* 2. Main Content Area */}
      <div className="flex flex-1 w-full relative">

        {/* 2a. Sidebar for Desktop (Static) and Mobile (Drawer) */}
        <div className="hidden md:block">
            {/* Desktop Sidebar: Always visible on medium screens and up */}
            <Sidebar isSidebarOpen={true} />
        </div>
        
        {/* Mobile Drawer Implementation */}
        <div className='md:hidden'>
            <Sidebar isSidebarOpen={isSidebarOpen} />
            
            {/* Overlay/Scrim to close drawer when clicking outside */}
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


        {/* 2b. Main Content Area */}
        <main
          className="flex-1 overflow-y-auto bg-[var(--background)] p-0 m-0"
        >
          <MainContent />
        </main>
      </div>
    </div>
  );
};

export default App;
