import React, { useState, useEffect } from 'react';
import { 
  getCurrentUser, 
  getFeedbacks as getFeedbacksAPI,
  getProjects as getProjectsAPI,
  getWorkers as getWorkersAPI,
  createFeedback as createFeedbackAPI,
  resolveFeedback as resolveFeedbackAPI
} from '../services/apiService';
import ModalNotification from '../components/ModalNotification';

const Feedback = () => {
  const currentUser = getCurrentUser();
  const [feedbacks, setFeedbacks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Form State
  const [feedbackForm, setFeedbackForm] = useState({
    projectId: '',
    toUserId: '',
    message: ''
  });

  // Modal Notification state
  const [notification, setNotification] = useState({
    isOpen: false,
    type: 'success',
    title: '',
    message: '',
    onConfirm: null
  });

  const showNotification = (message, type = 'success', title = '', onConfirm = null) => {
    setNotification({
      isOpen: true,
      type,
      title: title || (type === 'success' ? 'Berhasil' : type === 'error' ? 'Gagal' : 'Konfirmasi'),
      message,
      onConfirm
    });
  };

  const closeNotification = () => {
    setNotification(prev => ({ ...prev, isOpen: false }));
  };

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        const [feeds, projs, works] = await Promise.all([
          getFeedbacksAPI(),
          getProjectsAPI(null, false), // Fetch all projects for dropdown
          getWorkersAPI()
        ]);
        setFeedbacks(feeds);
        setProjects(projs);
        setWorkers(works);
      } catch (err) {
        console.error("Error loading feedback data:", err);
        showNotification('Gagal memuat data umpan balik: ' + err.message, 'error');
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  const handleSendFeedback = async (e) => {
    e.preventDefault();
    if (!feedbackForm.projectId || !feedbackForm.toUserId || !feedbackForm.message) {
      showNotification('Mohon lengkapi semua bidang feedback.', 'warning');
      return;
    }
    try {
      await createFeedbackAPI(feedbackForm.projectId, feedbackForm.toUserId, feedbackForm.message);
      const freshFeedbacks = await getFeedbacksAPI();
      setFeedbacks(freshFeedbacks);
      setFeedbackForm({ projectId: '', toUserId: '', message: '' });
      showNotification('Feedback/Revisi berhasil dikirim!', 'success');
    } catch (err) {
      showNotification('Gagal mengirim feedback: ' + err.message, 'error');
    }
  };

  const handleResolveFeedback = async (id) => {
    try {
      await resolveFeedbackAPI(id);
      const freshFeedbacks = await getFeedbacksAPI();
      setFeedbacks(freshFeedbacks);
      showNotification('Feedback berhasil ditandai selesai!', 'success');
    } catch (err) {
      showNotification('Gagal menyelesaikan feedback: ' + err.message, 'error');
    }
  };

  // Filter feedbacks and select lists based on role
  const myFeedbacks = currentUser.role === 'admin' 
    ? feedbacks 
    : feedbacks.filter(f => f.fromUserId === currentUser.id || f.toUserId === currentUser.id);

  const selectProjectsList = currentUser.role === 'admin'
    ? projects
    : projects.filter(p => p.workers && p.workers.includes(currentUser.id));

  const selectUsersList = currentUser.role === 'admin'
    ? workers
    : [{ id: 1, name: 'Super Admin' }]; // Ke Admin jika pengirim worker

  return (
    <div className="w-full p-8 bg-white min-h-[calc(100vh-80px)]">
      <h2 className="text-2xl font-bold text-secondary mb-4">Umpan Balik & Revisi Proyek</h2>
      <p className="text-gray-500 text-sm mb-6">Gunakan form di bawah untuk mengirim pesan revisi, koreksi, atau koordinasi tugas dalam proyek.</p>

      <div className="grid grid-cols-3 gap-8 max-lg:grid-cols-1">
        {/* Kirim Feedback */}
        <div className="bg-lightGray p-6 rounded-xl border col-span-1 h-fit">
          <h3 className="text-base font-bold text-secondary mb-4">Kirim Umpan Balik Baru</h3>
          <form onSubmit={handleSendFeedback} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-xs text-secondary font-semibold">Pilih Proyek</label>
              <select 
                className="p-2.5 rounded border border-primary bg-white text-sm outline-none focus:border-blue-500 disabled:opacity-50"
                value={feedbackForm.projectId}
                onChange={(e) => setFeedbackForm({ ...feedbackForm, projectId: e.target.value })}
                required
                disabled={isLoading}
              >
                <option value="">-- Pilih Proyek --</option>
                {selectProjectsList.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs text-secondary font-semibold">Kirim Ke</label>
              <select 
                className="p-2.5 rounded border border-primary bg-white text-sm outline-none focus:border-blue-500 disabled:opacity-50"
                value={feedbackForm.toUserId}
                onChange={(e) => setFeedbackForm({ ...feedbackForm, toUserId: e.target.value })}
                required
                disabled={isLoading}
              >
                <option value="">-- Pilih Penerima --</option>
                {selectUsersList.map(u => (
                  <option key={u.id} value={u.id}>{u.name}</option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs text-secondary font-semibold">Pesan Revisi/Koreksi</label>
              <textarea 
                rows="4"
                className="p-2.5 rounded border border-primary bg-white text-sm outline-none resize-none focus:border-blue-500 disabled:opacity-50"
                placeholder="Deskripsikan revisi visual, caption, atau teks..."
                value={feedbackForm.message}
                onChange={(e) => setFeedbackForm({ ...feedbackForm, message: e.target.value })}
                required
                disabled={isLoading}
              />
            </div>

            <button 
              type="submit"
              className="bg-primary text-white border-none p-3 rounded font-bold cursor-pointer hover:opacity-90 transition-opacity disabled:opacity-50"
              disabled={isLoading}
            >
              KIRIM PESAN
            </button>
          </form>
        </div>

        {/* List Feedback */}
        <div className="col-span-2 flex flex-col gap-4">
          <h3 className="text-lg font-bold text-secondary border-b pb-2">Daftar Feedback & Status</h3>
          {isLoading ? (
            <div className="flex flex-col gap-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="animate-pulse p-5 rounded-lg border bg-gray-50 flex gap-4">
                  <div className="flex-1">
                    <div className="h-4 bg-gray-200 rounded w-1/4 mb-3"></div>
                    <div className="h-16 bg-gray-200 rounded w-full"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : myFeedbacks.length === 0 ? (
            <div className="text-center p-8 bg-gray-50 rounded-lg text-gray-500 border border-dashed">
              Belum ada pesan umpan balik di dalam riwayat Anda.
            </div>
          ) : (
            myFeedbacks.map(f => (
              <div key={f.id} className={`p-5 rounded-lg border shadow-sm flex justify-between items-start gap-4 transition-colors ${
                f.isResolved ? 'bg-gray-50 border-gray-200 opacity-70' : 'bg-blue-50/30 border-blue-100'
              }`}>
                <div>
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="text-xs font-bold bg-primary text-white px-2 py-0.5 rounded">
                      {f.projectName}
                    </span>
                    <span className="text-xs text-gray-500">
                      Dari: <strong>{f.fromUserName}</strong> &rarr; Ke: <strong>{f.toUserName}</strong>
                    </span>
                    <span className="text-xs text-gray-400">
                      {f.createdAt}
                    </span>
                  </div>
                  <p className="text-sm text-gray-800 mt-3 bg-white/70 p-3 rounded border border-gray-100 italic">
                    "{f.message}"
                  </p>
                </div>
                <div>
                  {f.isResolved ? (
                    <span className="bg-green-100 text-green-700 text-xs font-bold px-2.5 py-1 rounded-full uppercase whitespace-nowrap">
                      ✔ Selesai
                    </span>
                  ) : (
                    // resolve diperbolehkan untuk Admin atau penerima feedback
                    (currentUser.role === 'admin' || f.toUserId === currentUser.id) ? (
                      <button 
                        className="bg-green-600 text-white border-none px-3 py-1.5 rounded text-xs font-bold hover:bg-green-700 transition-colors whitespace-nowrap"
                        onClick={() => handleResolveFeedback(f.id)}
                      >
                        Tandai Selesai
                      </button>
                    ) : (
                      <span className="bg-yellow-100 text-yellow-700 text-xs font-bold px-2.5 py-1 rounded-full uppercase whitespace-nowrap">
                        Menunggu
                      </span>
                    )
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
      
      {/* CENTRAL CUSTOM NOTIFICATION MODAL */}
      <ModalNotification
        isOpen={notification.isOpen}
        type={notification.type}
        title={notification.title}
        message={notification.message}
        onClose={closeNotification}
        onConfirm={notification.onConfirm}
      />
    </div>
  );
};

export default Feedback;