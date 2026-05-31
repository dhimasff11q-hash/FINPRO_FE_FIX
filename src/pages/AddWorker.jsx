import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import ModalNotification from '../components/ModalNotification';
import { registerWorker, getWorkers } from '../services/apiService';

const AddWorker = () => {
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activeMenu, setActiveMenu] = useState('add-worker');
  
  const [formData, setFormData] = useState({
    name: '',
    email: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [workers, setWorkers] = useState([]);
  const [isLoadingWorkers, setIsLoadingWorkers] = useState(true);

  // Modal Notification state
  const [notification, setNotification] = useState({
    isOpen: false,
    type: 'success',
    title: '',
    message: '',
    onConfirm: null,
    confirmText: 'Ya',
    cancelText: 'Batal'
  });

  const fetchWorkers = async () => {
    setIsLoadingWorkers(true);
    try {
      const data = await getWorkers();
      setWorkers(data);
    } catch (err) {
      console.error('Failed to fetch workers:', err);
    } finally {
      setIsLoadingWorkers(false);
    }
  };

  useEffect(() => {
    fetchWorkers();
  }, []);

  const showNotification = (message, type = 'success', title = '', onConfirm = null) => {
    setNotification({
      isOpen: true,
      type,
      title: title || (type === 'success' ? 'Berhasil' : type === 'error' ? 'Gagal' : 'Informasi'),
      message,
      onConfirm,
      confirmText: 'OK',
      cancelText: 'Batal'
    });
  };

  const closeNotification = () => {
    setNotification(prev => ({ ...prev, isOpen: false }));
  };

  const toggleSidebar = () => {
    setIsSidebarOpen(prev => !prev);
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await registerWorker(formData.name, formData.email);
      showNotification('Worker berhasil didaftarkan!', 'success', 'Berhasil', () => {
        setFormData({ name: '', email: '' });
        fetchWorkers();
      });
    } catch (err) {
      showNotification(err.message || 'Gagal mendaftarkan worker!', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // Intercept Sidebar menu clicks to navigate back to dashboard
  const handleMenuClick = (menuId) => {
    if (menuId !== 'add-worker') {
      navigate('/dashboard', { state: { activeMenu: menuId } });
    }
  };

  return (
    <div className="flex min-h-screen bg-white overflow-hidden">
      <Sidebar 
        isOpen={isSidebarOpen}
        toggleSidebar={toggleSidebar}
        activeMenu={activeMenu}
        setActiveMenu={handleMenuClick}
      />
      <div className={`flex-1 flex flex-col min-w-0 transition-[padding-left] duration-300 bg-white pt-[60px] md:pt-[70px] ${isSidebarOpen ? 'pl-0 md:pl-[250px]' : 'pl-0 md:pl-[80px]'}`}>
        <Navbar toggleSidebar={toggleSidebar} />
        
        <div className="flex-1 p-4 md:p-8 bg-white min-h-[calc(100vh-80px)] flex flex-col lg:flex-row gap-8 items-start justify-center">
          
          {/* Form Tambah Worker */}
          <div className="bg-lightGray p-6 md:p-8 rounded-[15px] w-full max-w-[500px] shadow-[0_10px_25px_rgba(0,0,0,0.1)] border border-gray-100 mx-auto lg:mx-0 shrink-0">
            <h2 className="text-2xl font-bold text-secondary mb-2 text-center">Add Worker</h2>
            <p className="text-gray-500 text-sm mb-6 text-center">Mendaftarkan akun worker baru. Password default adalah 12345678.</p>

            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              <div className="flex flex-col gap-2">
                <label className="text-sm text-secondary font-semibold uppercase">Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="p-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-primary"
                  placeholder="e.g. John Doe"
                  required
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-sm text-secondary font-semibold uppercase">Email</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="p-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-primary"
                  placeholder="e.g. worker@sifcreative.com"
                  required
                />
              </div>

              <button 
                type="submit" 
                disabled={isLoading} 
                className="bg-primary text-white border-none p-3 rounded-lg text-base font-bold cursor-pointer mt-4 hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {isLoading ? 'Menyimpan...' : 'Submit'}
              </button>
            </form>
          </div>

          {/* List Worker */}
          <div className="bg-lightGray p-6 md:p-8 rounded-[15px] w-full max-w-[700px] shadow-[0_10px_25px_rgba(0,0,0,0.1)] border border-gray-100 mx-auto lg:mx-0 flex-1">
            <h2 className="text-2xl font-bold text-secondary mb-2">Daftar Worker</h2>
            <p className="text-gray-500 text-sm mb-6">List semua akun worker yang terdaftar dalam sistem.</p>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse bg-white rounded-lg overflow-hidden border">
                <thead>
                  <tr className="bg-primary text-white text-sm">
                    <th className="p-3 font-semibold">Nama Worker</th>
                    <th className="p-3 font-semibold">Email</th>
                    <th className="p-3 font-semibold text-center">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {isLoadingWorkers ? (
                    <tr>
                      <td colSpan="3" className="text-center p-6 text-gray-500">Memuat data worker...</td>
                    </tr>
                  ) : workers.length === 0 ? (
                    <tr>
                      <td colSpan="3" className="text-center p-6 text-gray-500">Belum ada worker terdaftar.</td>
                    </tr>
                  ) : (
                    workers.map(worker => (
                      <tr key={worker.id} className="border-b border-gray-100 text-sm hover:bg-blue-50/50 transition-colors">
                        <td className="p-3 font-medium text-gray-800">{worker.name}</td>
                        <td className="p-3 text-gray-600">{worker.email}</td>
                        <td className="p-3 text-center">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                            worker.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                          }`}>
                            {worker.is_active ? 'Aktif' : 'Nonaktif'}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <ModalNotification
        isOpen={notification.isOpen}
        type={notification.type}
        title={notification.title}
        message={notification.message}
        onClose={closeNotification}
        onConfirm={notification.onConfirm || closeNotification}
        confirmText={notification.confirmText}
        cancelText={notification.cancelText}
      />
    </div>
  );
};

export default AddWorker;
