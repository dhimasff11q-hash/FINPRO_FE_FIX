import React from 'react';
import { useNavigate } from 'react-router-dom';
import { getCurrentUser, logout as logoutAPI } from '../services/apiService';

const Navbar = ({ toggleSidebar }) => {
  const navigate = useNavigate();
  const user = getCurrentUser();

  const handleLogout = async () => {
    try {
      await logoutAPI();
      navigate('/');
    } catch (err) {
      console.error('Logout failed:', err);
      navigate('/');
    }
  };

  // Ambil inisial nama (maksimal 3 huruf)
  const getInitials = (name) => {
    if (!name) return 'SIF';
    return name.split(' ').map(n => n[0]).join('').slice(0, 3).toUpperCase();
  };

  return (
    <nav className="flex justify-between items-center bg-primary fixed top-0 left-0 right-0 z-[1000] shadow-[0_2px_10px_rgba(0,0,0,0.1)] px-4 py-2.5 h-[60px] md:px-[30px] md:py-[15px] md:h-[70px]">
      <div className="flex items-center gap-2 sm:gap-5">
        <button 
          className="bg-transparent border-none text-white text-2xl cursor-pointer p-1 sm:p-[5px_10px] block md:hidden" 
          onClick={toggleSidebar}
          id="menuToggle"
        >
          ☰
        </button>
        
        <div className="flex items-center md:hidden">
          <div className="bg-secondary rounded-lg px-3 py-1.5 sm:px-[15px] sm:py-2">
            <h1 className="text-white text-base sm:text-xl font-bold m-0">SIF Creative.</h1>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 sm:gap-5">
        <button className="bg-secondary color-white border-none w-[35px] h-[35px] md:w-10 md:h-10 rounded-full text-[18px] md:text-xl cursor-pointer flex items-center justify-center transition-all duration-300 text-white hover:opacity-90">
          ?
        </button>
        
        <div className="flex items-center gap-2.5 cursor-pointer">
          <div className="bg-secondary rounded-full w-8 h-8 md:w-10 md:h-10 flex items-center justify-center">
            <span className="text-white text-xs md:text-sm font-bold">{getInitials(user?.name)}</span>
          </div>
          <span className="text-white text-sm font-semibold hidden md:block">{user?.name || 'Creative.'}</span>
        </div>

        <button 
          onClick={handleLogout} 
          className="bg-[#e74c3c] text-white border-none px-3 py-1.5 md:px-5 md:py-2 rounded-md cursor-pointer text-xs md:text-sm font-semibold transition-all duration-300 hover:opacity-90"
        >
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;