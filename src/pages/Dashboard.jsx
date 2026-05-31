import React, { useState, useEffect } from 'react';
import ProjectSidebar from '../components/ProjectSidebar';
import TableList from '../components/TableList';
import ModalNotification from '../components/ModalNotification';
import {
  getCurrentUser,
  getProjects as getProjectsAPI,
  getWorkers as getWorkersAPI,
  getDashboardStats as getDashboardStatsAPI,
  updateTaskField as updateTaskFieldAPI,
  getTaskMeta as getTaskMetaAPI
} from '../services/apiService';

const Dashboard = () => {
  const currentUser = getCurrentUser();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  
  const [activeRevisionTask, setActiveRevisionTask] = useState(null);
  const [isSavingRevision, setIsSavingRevision] = useState(false);
  
  // Master States
  const [dashboardStats, setDashboardStats] = useState(null);
  const [workers, setWorkers] = useState([]);
  const [taskMeta, setTaskMeta] = useState({ status: [], priority: [], category: [] });

  // Paginated Projects State
  const [paginatedProjectsData, setPaginatedProjectsData] = useState({
    data: [],
    currentPage: 1,
    lastPage: 1,
    total: 0
  });

  // Search State
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Filter State
  const [filters, setFilters] = useState({
    status: '',
    priority: '',
    category: '',
    worker: ''
  });

  const [isLoading, setIsLoading] = useState(true);

  // Modal Notification state
  const [notification, setNotification] = useState({
    isOpen: false,
    type: 'success',
    title: '',
    message: '',
    onConfirm: null,
    confirmText: 'Ya, Lanjutkan',
    cancelText: 'Batal'
  });

  const showNotification = (message, type = 'success', title = '', onConfirm = null, confirmText = 'Ya, Lanjutkan', cancelText = 'Batal') => {
    setNotification({
      isOpen: true,
      type,
      title: title || (type === 'success' ? 'Berhasil' : type === 'error' ? 'Gagal' : type === 'confirm' ? 'Konfirmasi' : 'Perhatian'),
      message,
      onConfirm,
      confirmText,
      cancelText
    });
  };

  const closeNotification = () => {
    setNotification(prev => ({ ...prev, isOpen: false }));
  };

  // Memuat data dari backend API saat komponen dipasang
  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true);
        const promises = [
          getDashboardStatsAPI(),
          getProjectsAPI(1, true, searchQuery, filters),
          getTaskMetaAPI()
        ];
        
        if (currentUser?.role === 'admin') {
          promises.push(getWorkersAPI());
        }
        
        const results = await Promise.all(promises);
        
        setDashboardStats(results[0]);
        setPaginatedProjectsData(results[1]);
        if (results[2]) setTaskMeta(results[2]);
        
        if (currentUser?.role === 'admin') {
          setWorkers(results[3]);
        }
      } catch (err) {
        console.error('Error loading data from API:', err);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  const handlePageChange = async (page) => {
    try {
      setIsLoading(true);
      const paginatedProj = await getProjectsAPI(page, true, searchQuery, filters);
      setPaginatedProjectsData(paginatedProj);
    } catch (err) {
      showNotification('Gagal memuat halaman: ' + err.message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const updateProjectsState = async () => {
    try {
      const paginatedProj = await getProjectsAPI(paginatedProjectsData.currentPage, true, searchQuery, filters);
      setPaginatedProjectsData(paginatedProj);
    } catch (err) {
      console.error('Error updating paginated projects:', err);
    }
  };

  const handleSearch = async () => {
    setSearchQuery(searchInput);
    try {
      setIsLoading(true);
      const paginatedProj = await getProjectsAPI(1, true, searchInput, filters);
      setPaginatedProjectsData(paginatedProj);
    } catch (err) {
      showNotification('Gagal mencari proyek: ' + err.message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const handleApplyFilters = async (newFilters) => {
    setFilters(newFilters);
    try {
      setIsLoading(true);
      const paginatedProj = await getProjectsAPI(1, true, searchQuery, newFilters);
      setPaginatedProjectsData(paginatedProj);
    } catch (err) {
      showNotification('Gagal menerapkan filter: ' + err.message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveRevisionDetail = async (taskId, projectId, text, originalText) => {
    if (text === originalText) {
      return; // Tidak ada perubahan, lewati
    }
    setIsSavingRevision(true);
    try {
      await updateTaskFieldAPI(taskId, projectId, 'revisionDetail', text);
      const paginatedProj = await getProjectsAPI(paginatedProjectsData.currentPage, true, searchQuery, filters);
      setPaginatedProjectsData(paginatedProj);
      setActiveRevisionTask(prev => prev ? { ...prev, originalRevisionDetail: text } : null);
    } catch (err) {
      console.error('Gagal menyimpan detail revisi:', err);
      showNotification('Gagal menyimpan detail revisi: ' + err.message, 'error');
    } finally {
      setIsSavingRevision(false);
    }
  };

  const handleCloseRevisionSidebar = async () => {
    if (activeRevisionTask) {
      await handleSaveRevisionDetail(
        activeRevisionTask.id, 
        activeRevisionTask.projectId, 
        activeRevisionTask.revisionDetail, 
        activeRevisionTask.originalRevisionDetail
      );
    }
    setActiveRevisionTask(null);
  };

  const handleOpenRevision = (task) => {
    setIsModalOpen(false);
    setActiveRevisionTask({
      ...task,
      originalRevisionDetail: task.revisionDetail
    });
  };

  useEffect(() => {
    setActiveRevisionTask(null);
    setIsModalOpen(false);
  }, []);

  const handleAddProject = () => {
    setActiveRevisionTask(null);
    setSelectedProject(null);
    setIsModalOpen(true);
  };

  const handleEditProject = (project) => {
    setActiveRevisionTask(null);
    setSelectedProject(project);
    setIsModalOpen(true);
  };

  const renderDashboardMain = () => {
    if (isLoading && !dashboardStats) {
      return (
        <div className="flex flex-col gap-6 bg-white p-8 animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-2"></div>
          <div className="grid grid-cols-4 gap-6 mb-4 max-lg:grid-cols-2 max-sm:grid-cols-1">
            <div className="bg-gray-200 h-32 rounded-xl"></div>
            <div className="bg-gray-200 h-32 rounded-xl"></div>
            <div className="bg-gray-200 h-32 rounded-xl"></div>
            <div className="bg-gray-200 h-32 rounded-xl"></div>
          </div>
          <div className="bg-gray-200 h-64 rounded-xl mt-4"></div>
        </div>
      );
    }

    if (currentUser.role === 'admin') {
      const stats = dashboardStats || {};
      const totalProjects = stats.projects?.total || 0;
      const approvedProjects = stats.projects?.approved || 0;
      const pendingProjects = stats.projects?.pending_approval || 0;
      const totalWorkersCount = stats.workers?.total || 0;
      
      const unpaidFinances = stats.finances?.total_pending_payout || 0;
      const paidFinances = stats.finances?.total_paid || 0;

      return (
        <div className="flex flex-col gap-6 bg-white p-8">
          <h2 className="text-2xl font-bold text-secondary mb-2">Overview Statistik (Admin)</h2>
          
          <div className="grid grid-cols-4 gap-6 mb-4 max-lg:grid-cols-2 max-sm:grid-cols-1">
            <div className="bg-primary text-white p-6 rounded-xl shadow-md">
              <div className="text-sm font-semibold uppercase opacity-85">Total Proyek</div>
              <div className="text-3xl font-bold mt-2">{totalProjects}</div>
              <div className="text-xs opacity-75 mt-1">{approvedProjects} Disetujui | {pendingProjects} Pending</div>
            </div>

            <div className="bg-[#27ae60] text-white p-6 rounded-xl shadow-md">
              <div className="text-sm font-semibold uppercase opacity-85">Worker Aktif</div>
              <div className="text-3xl font-bold mt-2">{totalWorkersCount}</div>
              <div className="text-xs opacity-75 mt-1">Mengelola proyek kreatif</div>
            </div>

            <div className="bg-[#f39c12] text-white p-6 rounded-xl shadow-md">
              <div className="text-sm font-semibold uppercase opacity-85">Gaji Tertunda (Unpaid)</div>
              <div className="text-3xl font-bold mt-2">Rp {unpaidFinances.toLocaleString('id-ID')}</div>
              <div className="text-xs opacity-75 mt-1">Dari invoice terkumpul</div>
            </div>

            <div className="bg-[#8e44ad] text-white p-6 rounded-xl shadow-md">
              <div className="text-sm font-semibold uppercase opacity-85">Total Terbayar (Paid)</div>
              <div className="text-3xl font-bold mt-2">Rp {paidFinances.toLocaleString('id-ID')}</div>
              <div className="text-xs opacity-75 mt-1">Transaksi finansial sukses</div>
            </div>
          </div>

          <TableList 
            projects={paginatedProjectsData.data}
            paginatedProjects={paginatedProjectsData.data}
            currentPage={paginatedProjectsData.currentPage}
            totalPages={paginatedProjectsData.lastPage}
            onPageChange={handlePageChange}
            onAddProject={handleAddProject} 
            onEditProject={handleEditProject} 
            updateProjectsState={updateProjectsState}
            onOpenRevision={handleOpenRevision}
            showNotification={showNotification}
            searchInput={searchInput}
            setSearchInput={setSearchInput}
            handleSearch={handleSearch}
            handleKeyDown={handleKeyDown}
            filters={filters}
            handleApplyFilters={handleApplyFilters}
            workers={workers}
            taskMeta={taskMeta}
            isLoading={isLoading}
          />
        </div>
      );
    } else {
      const stats = dashboardStats || {};
      const myProjectsLength = stats.projects?.assigned_count || 0;
      const totalTasks = stats.tasks?.total || 0;
      const completedTasks = stats.tasks?.completed || 0;
      
      const uninvoicedAmt = stats.finances?.uninvoiced_amount || 0;
      const unpaidEarnings = stats.finances?.unpaid_earnings || 0;
      const paidEarnings = stats.finances?.paid_earnings || 0;

      return (
        <div className="flex flex-col gap-6 bg-white p-8">
          <h2 className="text-2xl font-bold text-secondary mb-2">Overview Statistik (Worker)</h2>

          <div className="grid grid-cols-4 gap-6 mb-4 max-lg:grid-cols-2 max-sm:grid-cols-1">
            <div className="bg-primary text-white p-6 rounded-xl shadow-md">
              <div className="text-sm font-semibold uppercase opacity-85">Proyek Ditugaskan</div>
              <div className="text-3xl font-bold mt-2">{myProjectsLength} Proyek</div>
              <div className="text-xs opacity-75 mt-1">Aktif di ruang kerja Anda</div>
            </div>

            <div className="bg-[#27ae60] text-white p-6 rounded-xl shadow-md">
              <div className="text-sm font-semibold uppercase opacity-85">Status Tugas</div>
              <div className="text-3xl font-bold mt-2">{completedTasks}/{totalTasks} Selesai</div>
              <div className="text-xs opacity-75 mt-1">Tugas aktif Anda</div>
            </div>

            <div className="bg-[#f39c12] text-white p-6 rounded-xl shadow-md">
              <div className="text-sm font-semibold uppercase opacity-85">Gaji Belum Dibayar</div>
              <div className="text-3xl font-bold mt-2">Rp {unpaidEarnings.toLocaleString('id-ID')}</div>
              <div className="text-xs opacity-75 mt-1">Rp {uninvoicedAmt.toLocaleString('id-ID')} dapat diklaim invoice</div>
            </div>

            <div className="bg-[#8e44ad] text-white p-6 rounded-xl shadow-md">
              <div className="text-sm font-semibold uppercase opacity-85">Pendapatan Lunas (Paid)</div>
              <div className="text-3xl font-bold mt-2">Rp {paidEarnings.toLocaleString('id-ID')}</div>
              <div className="text-xs opacity-75 mt-1">Ditransfer ke rekening Anda</div>
            </div>
          </div>

          <TableList 
            projects={paginatedProjectsData.data}
            paginatedProjects={paginatedProjectsData.data}
            currentPage={paginatedProjectsData.currentPage}
            totalPages={paginatedProjectsData.lastPage}
            onPageChange={handlePageChange}
            onAddProject={handleAddProject} 
            onEditProject={handleEditProject} 
            updateProjectsState={updateProjectsState}
            onOpenRevision={handleOpenRevision}
            showNotification={showNotification}
            searchInput={searchInput}
            setSearchInput={setSearchInput}
            handleSearch={handleSearch}
            handleKeyDown={handleKeyDown}
            filters={filters}
            handleApplyFilters={handleApplyFilters}
            workers={workers}
            taskMeta={taskMeta}
            isLoading={isLoading}
          />
        </div>
      );
    }
  };

  return (
    <div className="flex w-full">
      <div className="flex-1 min-w-0 overflow-x-hidden">
        {renderDashboardMain()}
      </div>

      {/* REVISION SIDEBAR (KANAN) */}
      {activeRevisionTask && (
        <div className="fixed inset-x-0 bottom-0 top-[60px] z-[1000] w-full flex flex-col justify-between overflow-y-auto border-l border-gray-200 bg-gray-50 p-6 shadow-lg animate-slide-in-right md:sticky md:inset-auto md:top-[70px] md:h-[calc(100vh-70px)] md:w-[350px] md:min-w-[350px]">
          <div>
            <div className="flex justify-between items-center mb-6 border-b pb-3">
              <h3 className="font-bold text-lg text-secondary">
                {currentUser.role === 'admin' ? '📝 Detail Revisi Admin' : '🔍 Review Revisi'}
              </h3>
              <button 
                className="text-gray-400 hover:text-gray-600 border-none bg-transparent cursor-pointer text-xl"
                onClick={handleCloseRevisionSidebar}
              >
                ×
              </button>
            </div>

            <div className="mb-4">
              <span className="text-[10px] uppercase font-bold bg-primary text-white px-2 py-0.5 rounded">
                {activeRevisionTask.projectName}
              </span>
              <h4 className="font-bold text-base text-secondary mt-2">{activeRevisionTask.title}</h4>
              <p className="text-xs text-gray-500 mt-1">Ditugaskan ke: {activeRevisionTask.assigneeName}</p>
            </div>

            {currentUser.role === 'admin' ? (
              <div className="flex flex-col gap-2 mt-6">
                <label className="text-xs font-bold text-secondary uppercase">Instruksi Revisi (Admin)</label>
                <textarea
                  className="w-full p-3 rounded-lg border border-gray-300 text-sm outline-none bg-white focus:border-primary text-gray-800 resize-y"
                  rows="8"
                  value={activeRevisionTask.revisionDetail}
                  onChange={(e) => {
                    const val = e.target.value;
                    setActiveRevisionTask(prev => ({ ...prev, revisionDetail: val }));
                  }}
                  onBlur={(e) => {
                    handleSaveRevisionDetail(activeRevisionTask.id, activeRevisionTask.projectId, e.target.value, activeRevisionTask.originalRevisionDetail);
                  }}
                  placeholder="Masukkan instruksi revisi secara rinci untuk worker..."
                />
                <span className="text-[10px] text-gray-400 italic mt-1">Perubahan otomatis disimpan (Auto-save)</span>
              </div>
            ) : (
              <div className="flex flex-col gap-2 mt-6">
                <label className="text-xs font-bold text-secondary uppercase">Detail Revisi & Tanggapan Worker</label>
                <textarea
                  className="w-full p-3 rounded-lg border border-gray-300 text-sm outline-none bg-white focus:border-primary text-gray-800 resize-y"
                  rows="10"
                  value={activeRevisionTask.revisionDetail}
                  onChange={(e) => {
                    const val = e.target.value;
                    setActiveRevisionTask(prev => ({ ...prev, revisionDetail: val }));
                  }}
                  onBlur={(e) => {
                    handleSaveRevisionDetail(activeRevisionTask.id, activeRevisionTask.projectId, e.target.value, activeRevisionTask.originalRevisionDetail);
                  }}
                  placeholder="Tanggapi atau edit detail revisi di sini..."
                />
                <span className="text-[10px] text-gray-400 italic mt-1">Perubahan otomatis disimpan (Auto-save)</span>
              </div>
            )}
          </div>

          <div className="mt-8 border-t pt-4">
            <button
              className="w-full bg-secondary text-white border-none py-2.5 rounded-lg text-sm font-semibold cursor-pointer hover:opacity-90 transition-opacity disabled:opacity-50"
              onClick={handleCloseRevisionSidebar}
              disabled={isSavingRevision}
            >
              {isSavingRevision ? 'Menyimpan...' : 'Selesai & Tutup'}
            </button>
          </div>
        </div>
      )}

      {/* PROJECT SIDEBAR (KANAN) */}
      {isModalOpen && (
        <ProjectSidebar
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          project={selectedProject}
          projects={paginatedProjectsData.data}
          updateProjectsState={updateProjectsState}
          workers={workers}
          showNotification={showNotification}
        />
      )}

      {/* CENTRAL CUSTOM NOTIFICATION MODAL */}
      <ModalNotification
        isOpen={notification.isOpen}
        type={notification.type}
        title={notification.title}
        message={notification.message}
        onClose={closeNotification}
        onConfirm={notification.onConfirm}
        confirmText={notification.confirmText}
        cancelText={notification.cancelText}
      />
    </div>
  );
};

export default Dashboard;