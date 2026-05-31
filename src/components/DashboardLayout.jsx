import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Sidebar from './Sidebar';

const DashboardLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const toggleSidebar = () => {
    setIsSidebarOpen(prev => !prev);
  };

  return (
    <div className="flex min-h-screen bg-white">
      <Sidebar 
        isOpen={isSidebarOpen}
        toggleSidebar={toggleSidebar}
      />
      <div className={`flex-1 flex min-w-0 transition-[padding-left] duration-300 bg-white pt-[60px] md:pt-[70px] ${isSidebarOpen ? 'pl-0 md:pl-[250px]' : 'pl-0 md:pl-[80px]'}`}>
        <Navbar toggleSidebar={toggleSidebar} />
        <Outlet />
      </div>
    </div>
  );
};

export default DashboardLayout;