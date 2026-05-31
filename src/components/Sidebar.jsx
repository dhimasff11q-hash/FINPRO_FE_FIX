import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { getCurrentUser } from '../services/apiService';
import { LayoutDashboard, CreditCard, MessageSquare, UserPlus, ChevronLeft, ChevronRight } from 'lucide-react';

const Sidebar = ({ isOpen, toggleSidebar }) => {
  const user = getCurrentUser();
  const isAdmin = user && user.role === 'admin';
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
    { id: 'payment', label: 'Payment', icon: <CreditCard size={20} /> },
    { id: 'feedback', label: 'Feedback', icon: <MessageSquare size={20} /> },
  ];

  if (isAdmin) {
    menuItems.push({ id: 'add-worker', label: 'Add Worker', icon: <UserPlus size={20} /> });
  }

  const handleMenuClick = (id) => {
    navigate(`/${id}`);
    
    // Close sidebar on mobile after clicking
    if (window.innerWidth < 768 && typeof toggleSidebar === 'function') {
      toggleSidebar();
    }
  };

  return (
    <>
      {/* Overlay on mobile when sidebar is open */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-[1005] md:hidden"
          onClick={toggleSidebar}
        ></div>
      )}
      <div
        className={`fixed left-0 top-0 h-screen bg-sidebarBlue text-white transition-[width] duration-300 overflow-x-hidden z-[1010] flex flex-col ${
          isOpen ? 'w-[250px]' : 'w-0 md:w-[80px]'
        }`}
      >
      <div className={`p-5 flex items-center ${isOpen ? 'justify-between' : 'justify-center'} min-h-[70px] border-b border-white/10`}>
        {isOpen && (
          <div className="overflow-hidden">
            <h2 className="text-[1.25rem] font-bold whitespace-nowrap">SIF Creative.</h2>
            <p className="text-[0.75rem] opacity-80 whitespace-nowrap">Project</p>
          </div>
        )}
        <button 
          onClick={toggleSidebar} 
          className="bg-transparent border-none text-white cursor-pointer hover:bg-activeBlue p-2 rounded-full flex shrink-0 transition-colors"
          title={isOpen ? "Minimize Sidebar" : "Expand Sidebar"}
        >
          {isOpen ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
        </button>
      </div>

      <nav className="mt-4 flex-1">
        {menuItems.map((item) => (
          <div
            key={item.id}
            onClick={() => handleMenuClick(item.id)}
            className={`px-5 py-3.5 cursor-pointer transition-all duration-300 mb-1 flex items-center border-l-4 ${
              isOpen ? 'justify-start' : 'justify-center'
            } ${
              location.pathname === `/${item.id}` || (location.pathname === '/' && item.id === 'dashboard')
                ? 'bg-activeBlue border-borderBlue' 
                : 'bg-transparent border-transparent hover:bg-[rgba(59,130,246,0.5)]'
            }`}
            title={!isOpen ? item.label : ""}
          >
            <div className="flex-shrink-0">{item.icon}</div>
            <span className={`ml-3 whitespace-nowrap font-medium transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 hidden'}`}>
              {item.label}
            </span>
          </div>
        ))}
      </nav>
    </div>
    </>
  );
};

export default Sidebar;