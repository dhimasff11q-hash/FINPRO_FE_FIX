import React, { useState, useEffect } from 'react';
import { 
  getCurrentUser, 
  updateTaskField as updateTaskFieldAPI, 
  getProjects as getProjectsAPI, 
  deleteProject as deleteProjectAPI 
} from '../services/apiService';
import TaskCard from './dashboard/tasks/TaskCard';
import TaskCardSkeleton from './dashboard/tasks/TaskCardSkeleton';

const TableList = ({ 
  projects, 
  paginatedProjects, 
  currentPage, 
  totalPages, 
  onPageChange, 
  onAddProject, 
  onEditProject, 
  updateProjectsState, 
  onOpenRevision, 
  showNotification,
  searchInput,
  setSearchInput,
  handleSearch,
  handleKeyDown,
  filters,
  handleApplyFilters,
  workers,
  taskMeta,
  isLoading
}) => {
  const currentUser = getCurrentUser();

  const formatLabel = (val) => {
    if (!val) return '';
    return val.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  };
  
  // Local state for filters
  const [tempFilters, setTempFilters] = useState({
    status: filters?.status || '',
    priority: filters?.priority || '',
    category: filters?.category || '',
    worker: filters?.worker || ''
  });

  useEffect(() => {
    if (filters) {
      setTempFilters({
        status: filters.status || '',
        priority: filters.priority || '',
        category: filters.category || '',
        worker: filters.worker || ''
      });
    }
  }, [filters]);
  
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [editingTasks, setEditingTasks] = useState({});

  const getProgressStyle = (task, editState) => {
    const statusChecking = editState ? editState.statusChecking : task.statusChecking;
    const status = editState ? editState.status : task.status;

    if (statusChecking === 'Revisi') {
      return {
        bgClass: 'bg-[#e74c3c] text-white font-bold',
        text: 'Revision'
      };
    }
    if (status === 'not_started') {
      return {
        bgClass: 'bg-gray-500 text-white font-bold',
        text: 'Not Started'
      };
    }
    if (status === 'in_progress') {
      return {
        bgClass: 'bg-[#f1c40f] text-gray-900 font-bold',
        text: 'On Progress'
      };
    }
    if (status === 'completed' || statusChecking === 'ACC') {
      return {
        bgClass: 'bg-[#27ae60] text-white font-bold',
        text: 'Resolved'
      };
    }
    if (status === 'resolved') {
      return {
        bgClass: 'bg-[#f1c40f] text-gray-900 font-bold',
        text: 'Resolved'
      };
    }
    return {
      bgClass: 'bg-gray-500 text-white font-bold',
      text: 'Not Started'
    };
  };

  // Dapatkan detail proyek terpilih
  const selectedProj = projects.find(p => p.id === parseInt(selectedProjectId));

  // Fungsi hapus proyek dari bagian kontrol luar tabel
  const handleDeleteProject = async (projId) => {
    showNotification(
      'Apakah Anda yakin ingin menghapus proyek ini? Tindakan ini akan menghapus proyek dan semua tugas di dalamnya.',
      'confirm',
      'Konfirmasi Hapus Proyek',
      async () => {
        try {
          await deleteProjectAPI(projId);
          updateProjectsState();
          setSelectedProjectId('');
          showNotification('Proyek berhasil dihapus!', 'success');
        } catch (err) {
          showNotification('Gagal menghapus proyek: ' + err.message, 'error');
        }
      }
    );
  };

  // Cek apakah tanggal deadline terlewati (overdue) dan tugas belum selesai
  const isOverdue = (deadlineStr, taskStatus) => {
    if (!deadlineStr || taskStatus === 'completed') return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const deadline = new Date(deadlineStr);
    deadline.setHours(0, 0, 0, 0);
    return deadline < today;
  };

  // Ambil list tugas secara dinamis berdasarkan data proyek terpaginasi dari Backend
  const getTasksList = () => {
    const tasksList = [];
    const displayProjects = paginatedProjects || [];

    displayProjects.forEach(project => {
      project.tasks.forEach(task => {
        if (currentUser.role === 'worker' && task.assignedTo !== currentUser.id) {
          return;
        }

        tasksList.push({
          ...task,
          projectName: project.name,
          clientName: project.clientName,
          statusChecking: task.statusChecking || '',
          revisionDetail: task.revisionDetail || '',
          assigneeName: task.assigneeName || 'Belum Ditugaskan',
          projectObj: project
        });
      });
    });
    return tasksList;
  };

  const tasks = getTasksList();

  // Inisialisasi local editing state
  useEffect(() => {
    const initialEditing = {};
    tasks.forEach(task => {
      initialEditing[task.id] = {
        progressPercentage: task.progressPercentage || 0,
        priority: task.priority || 'MEDIUM',
        deadline: task.deadline || '',
        statusChecking: task.statusChecking || '',
        revisionDetail: task.revisionDetail || '',
        status: task.status || 'not_started'
      };
    });
    setEditingTasks(initialEditing);

    // Reset selected project if it has been deleted
    if (selectedProjectId) {
      const exists = projects.some(p => p.id === parseInt(selectedProjectId));
      if (!exists) {
        setSelectedProjectId('');
      }
    }
  }, [paginatedProjects, selectedProjectId]);

  const handleInputChange = (taskId, field, value) => {
    setEditingTasks(prev => ({
      ...prev,
      [taskId]: {
        ...prev[taskId],
        [field]: value
      }
    }));
  };

  // Simpan otomatis ke master state (Auto-save)
  const handleAutoSave = async (taskId, projectId, field, value) => {
    try {
      await updateTaskFieldAPI(taskId, projectId, field, value);
      updateProjectsState();
    } catch (err) {
      showNotification('Gagal menyimpan perubahan ke server: ' + err.message, 'error');
    }
  };

  // Menentukan class warna border-l dan background baris tugas
  const getRowStyleClass = (task) => {
    const overdue = isOverdue(task.deadline, task.status);
    const priorityUpper = (task.priority || 'MEDIUM').toUpperCase();

    let borderCol = 'border-l-[#3498db]'; // default medium blue
    if (priorityUpper === 'LOW') borderCol = 'border-l-[#27ae60]'; // green
    if (priorityUpper === 'MEDIUM') borderCol = 'border-l-[#3498db]'; // blue
    if (priorityUpper === 'HIGH') borderCol = 'border-l-[#f39c12]'; // orange
    if (priorityUpper === 'URGENT') borderCol = 'border-l-[#e74c3c]'; // red

    if (overdue) {
      return `border-l-[6px] border-l-[#e74c3c] bg-red-950/20`;
    }

    return `border-l-4 ${borderCol} hover:bg-white/5`;
  };

  return (
    <div className="bg-lightGray rounded-[15px] p-4 md:p-[30px] min-h-[calc(100vh-40px)]">
      {/* HEADER CONTROL AREA (DI LUAR TABEL) */}
      <div className="flex flex-col 2xl:flex-row justify-between items-start 2xl:items-center mb-6 gap-4">
        <h1 className="text-2xl md:text-[32px] text-secondary m-0 font-bold shrink-0">
          {currentUser.role === 'admin' ? 'Dashboard Admin' : 'Dashboard Worker'}
        </h1>
        
        <div className="flex flex-row flex-wrap items-center gap-3 w-full 2xl:w-auto 2xl:justify-end">
          {/* SEARCH INPUT */}
          <div className="flex items-center bg-white border border-gray-300 rounded-lg overflow-hidden shadow-sm shrink-0 w-full sm:w-auto">
            <input 
              type="text" 
              placeholder="Cari Nama Brand..." 
              className="p-2 text-sm outline-none flex-1 min-w-[120px] sm:w-[220px]"
              value={searchInput || ''}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyDown={handleKeyDown}
            />
            <button 
              className="bg-primary text-white border-none p-2 px-5 text-sm font-bold cursor-pointer hover:opacity-90 transition-opacity"
              onClick={handleSearch}
            >
              Search
            </button>
          </div>

          {/* FILTERS */}
          <div className="flex items-center gap-2 bg-white p-2 rounded-lg border border-gray-300 shadow-sm flex-wrap shrink-0 w-full xl:w-auto">
            <select
              className="p-2 text-sm outline-none bg-gray-50 border border-gray-200 rounded-md focus:border-primary"
              value={tempFilters.status}
              onChange={(e) => setTempFilters({...tempFilters, status: e.target.value})}
            >
              <option value="">Semua Status</option>
              {taskMeta?.status?.map(s => (
                <option key={s} value={s}>{formatLabel(s)}</option>
              ))}
            </select>

            <select
              className="p-2 text-sm outline-none bg-gray-50 border border-gray-200 rounded-md focus:border-primary"
              value={tempFilters.priority}
              onChange={(e) => setTempFilters({...tempFilters, priority: e.target.value})}
            >
              <option value="">Semua Prioritas</option>
              {taskMeta?.priority?.map(p => (
                <option key={p} value={p}>{formatLabel(p)}</option>
              ))}
            </select>

            <select
              className="p-2 text-sm outline-none bg-gray-50 border border-gray-200 rounded-md focus:border-primary"
              value={tempFilters.category}
              onChange={(e) => setTempFilters({...tempFilters, category: e.target.value})}
            >
              <option value="">Semua Kategori</option>
              {taskMeta?.category?.map(c => (
                <option key={c} value={c}>{formatLabel(c)}</option>
              ))}
            </select>

            {currentUser.role === 'admin' && (
              <select
                className="p-2 text-sm outline-none bg-gray-50 border border-gray-200 rounded-md focus:border-primary max-w-[200px]"
                value={tempFilters.worker}
                onChange={(e) => setTempFilters({...tempFilters, worker: e.target.value})}
              >
                <option value="">Semua Worker</option>
                {workers?.map(w => (
                  <option key={w.id} value={w.id}>{w.name}</option>
                ))}
              </select>
            )}

            <button
              className="bg-secondary text-white border-none p-2 px-4 text-sm font-bold rounded-md cursor-pointer hover:opacity-90 transition-opacity whitespace-nowrap"
              onClick={() => handleApplyFilters(tempFilters)}
            >
              Apply Filters
            </button>
          </div>

          {currentUser.role === 'admin' && (
          <div className="flex items-center gap-2 flex-wrap bg-white p-2 rounded-lg border shadow-sm shrink-0 w-full xl:w-auto">
            <button 
              className="bg-primary text-white border-none p-[8px_16px] rounded-md text-sm font-bold cursor-pointer transition-all duration-300 hover:opacity-90 whitespace-nowrap" 
              onClick={onAddProject}
            >
              + Add Project
            </button>

            <div className="h-5 w-px bg-gray-200 mx-1 hidden sm:block"></div>
            
            <select
              className="p-2 rounded-md border border-gray-300 bg-white text-sm outline-none text-gray-700 font-semibold max-w-[160px]"
              value={selectedProjectId}
              onChange={(e) => setSelectedProjectId(e.target.value)}
            >
              <option value="">-- Pilih Proyek --</option>
              {projects.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>

            <button
              className="bg-[#f39c12] text-white border-none p-[8px_16px] rounded-md text-sm font-bold cursor-pointer transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
              disabled={!selectedProjectId}
              onClick={() => onEditProject(selectedProj)}
            >
              Edit Proyek
            </button>

            <button
              className="bg-[#e74c3c] text-white border-none p-[8px_16px] rounded-md text-sm font-bold cursor-pointer transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
              disabled={!selectedProjectId}
              onClick={() => handleDeleteProject(selectedProj.id)}
            >
              Hapus Proyek
            </button>
          </div>
          )}
        </div>
      </div>

      {/* TASK CARDS AREA */}
      <div>
        {isLoading ? (
          <div className="grid gap-4 items-start" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))' }}>
            {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
              <TaskCardSkeleton key={`skel-${i}`} />
            ))}
          </div>
        ) : tasks.length === 0 ? (
          <div className="p-6 text-center text-gray-500 italic bg-white rounded-[10px] shadow-sm">
            Tidak ada tugas yang terdaftar saat ini.
          </div>
        ) : (
          <div className="grid gap-4 items-start" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))' }}>
            {tasks.map((task) => {
              const editState = editingTasks[task.id] || { 
                progressPercentage: 0, 
                priority: 'MEDIUM', 
                deadline: '', 
                statusChecking: 'Revisi', 
                revisionDetail: '',
                status: 'not_started'
              };

              return (
                <TaskCard
                  key={task.id}
                  task={task}
                  editState={editState}
                  currentUser={currentUser}
                  handleInputChange={handleInputChange}
                  handleAutoSave={handleAutoSave}
                  onEditProject={onEditProject}
                  onOpenRevision={onOpenRevision}
                />
              );
            })}
          </div>
        )}
      </div>
      
      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-2 mt-6">
          <button
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="px-4 py-2 bg-primary text-white font-bold rounded-lg text-xs disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90 transition-opacity"
          >
            Kembali
          </button>
          
          {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
            <button
              key={page}
              onClick={() => onPageChange(page)}
              className={`px-3 py-2 rounded-lg text-xs font-bold transition-all ${
                currentPage === page 
                  ? 'bg-white text-primary border border-primary shadow-sm' 
                  : 'bg-primary text-white hover:opacity-90'
              }`}
            >
              {page}
            </button>
          ))}
          
          <button
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="px-4 py-2 bg-primary text-white font-bold rounded-lg text-xs disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90 transition-opacity"
          >
            Lanjut
          </button>
        </div>
      )}
    </div>
  );
};

export default TableList;