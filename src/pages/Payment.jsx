import React, { useState, useEffect, useRef } from 'react';
import { 
  getCurrentUser, 
  getInvoices as getInvoicesAPI,
  getUninvoicedTasks as getUninvoicedTasksAPI,
  createInvoice as createInvoiceAPI,
  payInvoiceWithFiles as payInvoiceWithFilesAPI,
  deleteInvoice as deleteInvoiceAPI
} from '../services/apiService';
import ModalNotification from '../components/ModalNotification';

const Payment = () => {
  const currentUser = getCurrentUser();
  const [invoices, setInvoices] = useState([]);
  const [uninvoicedTasks, setUninvoicedTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeMenu, setActiveMenu] = useState('payment'); // 'payment' or 'success'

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

  // Payment Modal (Admin)
  const [paymentModal, setPaymentModal] = useState({
    isOpen: false,
    invoiceId: null,
    invoiceFile: null,
    transferProofFile: null,
    isSubmitting: false
  });
  
  const fileInputRef = useRef(null);
  const transferFileInputRef = useRef(null);

  const loadData = async () => {
    setIsLoading(true);
    try {
      if (currentUser.role === 'admin') {
        const invs = await getInvoicesAPI();
        setInvoices(invs);
      } else {
        const [invs, tasks] = await Promise.all([
          getInvoicesAPI(),
          getUninvoicedTasksAPI()
        ]);
        setInvoices(invs);
        setUninvoicedTasks(tasks);
      }
    } catch (err) {
      console.error("Error loading payment data:", err);
      showNotification('Gagal memuat data pembayaran: ' + err.message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Worker submit invoice via API
  const handleWorkerSubmitInvoice = async () => {
    try {
      const completedTasks = uninvoicedTasks;
      if (completedTasks.length === 0) {
        showNotification('Tidak ada tugas selesai yang perlu ditagih.', 'warning');
        return;
      }

      // Ambil semua unique project ID yang memiliki completed tasks
      const uniqueProjectIds = [...new Set(completedTasks.map(t => t.project_id))];
      
      // Loop dan buat invoice untuk masing-masing proyek
      for (const projId of uniqueProjectIds) {
        await createInvoiceAPI(projId, currentUser.id);
      }

      await loadData();
      setActiveMenu('success');
    } catch (err) {
      showNotification('Gagal mengirim invoice: ' + err.message, 'error');
    }
  };

  // Admin open payment modal
  const openPaymentModal = (invoiceId) => {
    setPaymentModal({
      isOpen: true,
      invoiceId,
      invoiceFile: null,
      transferProofFile: null,
      isSubmitting: false
    });
  };

  const closePaymentModal = () => {
    setPaymentModal({
      isOpen: false,
      invoiceId: null,
      invoiceFile: null,
      transferProofFile: null,
      isSubmitting: false
    });
  };

  const handleAdminPaySubmit = async (e) => {
    e.preventDefault();
    if (!paymentModal.invoiceFile || !paymentModal.transferProofFile) {
      showNotification('Harap unggah kedua file (Invoice & Bukti Transfer)!', 'warning');
      return;
    }

    try {
      setPaymentModal(prev => ({ ...prev, isSubmitting: true }));
      await payInvoiceWithFilesAPI(
        paymentModal.invoiceId, 
        paymentModal.invoiceFile, 
        paymentModal.transferProofFile
      );
      
      showNotification('Pembayaran berhasil dikonfirmasi!', 'success');
      closePaymentModal();
      await loadData();
    } catch (err) {
      showNotification('Gagal konfirmasi pembayaran: ' + err.message, 'error');
      setPaymentModal(prev => ({ ...prev, isSubmitting: false }));
    }
  };

  const SkeletonRow = () => (
    <tr className="border-b animate-pulse">
      <td className="p-3"><div className="h-4 bg-gray-200 rounded w-3/4"></div></td>
      <td className="p-3"><div className="h-4 bg-gray-200 rounded w-1/2"></div></td>
      <td className="p-3"><div className="h-4 bg-gray-200 rounded w-24"></div></td>
      <td className="p-3"><div className="h-4 bg-gray-200 rounded w-32"></div></td>
      <td className="p-3"><div className="h-6 bg-gray-200 rounded-full w-20"></div></td>
      {currentUser.role === 'admin' && (
        <td className="p-3"><div className="h-8 bg-gray-200 rounded w-20 mx-auto"></div></td>
      )}
    </tr>
  );

  const renderContent = () => {
    if (currentUser.role === 'admin') {
      // Admin payment view: view invoices list
      return (
        <div className="p-8 bg-white min-h-[calc(100vh-80px)]">
          <div className="flex justify-between items-center mb-6 border-b pb-4">
            <div>
              <h1 className="text-2xl font-bold text-secondary">Manajemen Invoice & Pembayaran</h1>
              <p className="text-gray-500 text-sm mt-1">Daftar tagihan yang dikirim oleh worker untuk dikonfirmasi</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse mt-4 bg-white shadow-sm rounded-lg overflow-hidden border">
              <thead>
                <tr className="bg-gray-100 text-gray-700 text-sm">
                  <th className="p-3 text-left border-b font-semibold">Worker</th>
                  <th className="p-3 text-left border-b font-semibold">Project</th>
                  <th className="p-3 text-left border-b font-semibold">Total Tagihan</th>
                  <th className="p-3 text-left border-b font-semibold">Shipment </th>
                  <th className="p-3 text-left border-b font-semibold">Status</th>
                  <th className="p-3 text-center border-b font-semibold">Action</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <>
                    <SkeletonRow />
                    <SkeletonRow />
                    <SkeletonRow />
                  </>
                ) : invoices.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center p-6 text-gray-500">Tidak ada data invoice.</td>
                  </tr>
                ) : (
                  invoices.map(inv => (
                    <tr key={inv.id} className="border-b text-sm hover:bg-gray-50">
                      <td className="p-3 font-semibold text-gray-800">{inv.workerName}</td>
                      <td className="p-3 text-gray-600">{inv.projectName}</td>
                      <td className="p-3 text-gray-800 font-bold">Rp {inv.totalAmount.toLocaleString('id-ID')}</td>
                      <td className="p-3 text-gray-500">{inv.createdAt}</td>
                      <td className="p-3">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                          inv.status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                        }`}>
                          {inv.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="p-3 text-center flex justify-center gap-2">
                        {inv.status !== 'paid' && (
                          <button 
                            className="bg-[#27ae60] text-white px-3 py-1.5 rounded text-xs font-bold hover:bg-green-600"
                            onClick={() => openPaymentModal(inv.id)}
                          >
                            BAYAR !!!
                          </button>
                        )}
                        {inv.status === 'paid' && inv.filePath && (
                          <a 
                            href={`http://127.0.0.1:8000/storage/${inv.filePath}`} 
                            target="_blank" 
                            rel="noreferrer"
                            className="bg-blue-500 text-white px-3 py-1.5 rounded text-xs font-bold hover:bg-blue-600 inline-block"
                          >
                            Lihat Invoice
                          </a>
                        )}
                        {inv.status === 'paid' && inv.transferProofPath && (
                          <a 
                            href={`http://127.0.0.1:8000/storage/${inv.transferProofPath}`} 
                            target="_blank" 
                            rel="noreferrer"
                            className="bg-purple-500 text-white px-3 py-1.5 rounded text-xs font-bold hover:bg-purple-600 inline-block"
                          >
                            Lihat Bukti
                          </a>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      );
    } else {
      // Worker payment view: list completed and uninvoiced tasks, and submit invoice
      const subtotal = uninvoicedTasks.length * 50000;
      const myInvoices = invoices.filter(i => i.workerId === currentUser.id);

      return (
        <div className="p-8 bg-white min-h-[calc(100vh-80px)]">
          <div className="flex justify-between items-center mb-6 border-b pb-4">
            <div>
              <h1 className="text-2xl font-bold text-secondary">Klaim Pembayaran Gaji</h1>
              <p className="text-gray-500 text-sm mt-1">Klaim tugas berstatus "Completed" dengan tarif flat Rp 50.000,- per tugas</p>
            </div>
          </div>

          {activeMenu === 'success' ? (
            <div className="text-center px-5 py-[60px]">
              <div className="text-[2rem] font-bold text-[#10b981] mb-2.5">Terima kasih kerja kerasnya!</div>
              <p className="text-lg text-gray-500">Invoice berhasil diupload/dikirim.</p>
              <button 
                className="p-[12px_30px] text-base font-semibold border-none rounded-md cursor-pointer mt-[30px] transition-all bg-[#2563eb] text-white hover:opacity-90"
                onClick={() => setActiveMenu('payment')}
              >
                Kembali
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-8">
              {/* Completed Tasks to Invoice */}
              <div className="bg-lightGray p-6 rounded-xl">
                <h3 className="text-lg font-bold text-secondary mb-4">Tugas Selesai Belum Ditagihkan</h3>
                {isLoading ? (
                  <div className="animate-pulse flex flex-col gap-4">
                    <div className="h-10 bg-gray-200 rounded w-full"></div>
                    <div className="h-10 bg-gray-200 rounded w-full"></div>
                  </div>
                ) : uninvoicedTasks.length === 0 ? (
                  <div className="text-center p-6 bg-white rounded-lg text-gray-500">
                    Tidak ada tugas selesai baru untuk ditagih saat ini.
                  </div>
                ) : (
                  <div>
                    <table className="w-full border-collapse bg-white rounded-lg overflow-hidden border">
                      <thead>
                        <tr className="bg-primary text-white text-sm">
                          <th className="p-3 text-left font-semibold">Nama Proyek</th>
                          <th className="p-3 text-left font-semibold">Deskripsi Proyek</th>
                          <th className="p-3 text-left font-semibold">Kategori</th>
                          <th className="p-3 text-right font-semibold">Tarif</th>
                        </tr>
                      </thead>
                      <tbody>
                        {uninvoicedTasks.map(t => (
                          <tr key={t.id} className="border-b text-sm">
                            <td className="p-3 text-gray-800 font-medium">{t.projectName}</td>
                            <td className="p-3 text-gray-600">{t.description || '-'}</td>
                            <td className="p-3 text-gray-500 uppercase">{t.category}</td>
                            <td className="p-3 text-right text-gray-800 font-semibold">Rp 50.000</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>

                    <div className="mt-5 text-right p-[15px] bg-gray-50 rounded-md border">
                      <span className="text-base text-gray-500 mr-2.5">SUBTOTAL</span>
                      <span className="text-[1.25rem] font-bold text-secondary">
                        Rp {subtotal.toLocaleString('id-ID')}
                      </span>
                    </div>

                    <div className="text-center">
                      <button 
                        className="p-[12px_30px] text-base font-semibold border-none rounded-md cursor-pointer mt-[30px] transition-all bg-[#2563eb] text-white hover:opacity-90" 
                        onClick={handleWorkerSubmitInvoice}
                      >
                        BAYAR !!! (KIRIM INVOICE)
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Invoices History */}
              <div className="bg-lightGray p-6 rounded-xl">
                <h3 className="text-lg font-bold text-secondary mb-4">Riwayat Pengajuan Invoice Anda</h3>
                <div className="overflow-x-auto bg-white rounded-lg border">
                  <table className="w-full border-collapse text-sm">
                    <thead>
                      <tr className="bg-gray-100 text-gray-700 text-left">
                        <th className="p-3 font-semibold">Invoice</th>
                        <th className="p-3 font-semibold">Bukti Transfer</th>
                        <th className="p-3 font-semibold">Total Tagihan</th>
                        <th className="p-3 font-semibold">Tanggal Kirim</th>
                        <th className="p-3 font-semibold">Status Pembayaran</th>
                      </tr>
                    </thead>
                    <tbody>
                      {isLoading ? (
                        <>
                          <SkeletonRow />
                          <SkeletonRow />
                        </>
                      ) : myInvoices.length === 0 ? (
                        <tr>
                          <td colSpan="5" className="text-center p-6 text-gray-500">Belum ada pengajuan invoice.</td>
                        </tr>
                      ) : (
                        myInvoices.map(inv => (
                          <tr key={inv.id} className="border-b">
                            <td className="p-3">
                              {inv.filePath ? (
                                <a 
                                  href={`http://127.0.0.1:8000/storage/${inv.filePath}`} 
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  className="text-primary font-medium underline hover:text-blue-700"
                                >
                                  Lihat Invoice
                                </a>
                              ) : (
                                <span className="text-gray-400 italic">Belum ada file</span>
                              )}
                            </td>
                            <td className="p-3">
                              {inv.transferProofPath ? (
                                <a 
                                  href={`http://127.0.0.1:8000/storage/${inv.transferProofPath}`} 
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  className="text-purple-600 font-medium underline hover:text-purple-800"
                                >
                                  Lihat Bukti
                                </a>
                              ) : (
                                <span className="text-gray-400 italic">Belum ada file</span>
                              )}
                            </td>
                            <td className="p-3 font-bold text-gray-800">Rp {inv.totalAmount.toLocaleString('id-ID')}</td>
                            <td className="p-3 text-gray-500">{inv.createdAt}</td>
                            <td className="p-3">
                              <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                                inv.status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                              }`}>
                                {inv.status.toUpperCase()}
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
          )}
        </div>
      );
    }
  };

  return (
    <div className="w-full">
      {renderContent()}

      {/* ADMIN PAYMENT MODAL */}
      {paymentModal.isOpen && (
        <div className="fixed inset-0 backdrop-blur-sm bg-black/40 flex items-center justify-center z-[100] p-4 transition-all">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="bg-primary text-white p-4 font-bold text-lg flex justify-between items-center">
              <span>Konfirmasi Pembayaran</span>
              <button 
                onClick={closePaymentModal}
                className="text-white bg-transparent border-none text-2xl leading-none cursor-pointer hover:opacity-75"
              >&times;</button>
            </div>
            
            <form onSubmit={handleAdminPaySubmit} className="p-6 flex flex-col gap-5">
              <div className="bg-blue-50 text-blue-800 p-3 rounded text-sm border border-blue-200">
                Pastikan Anda mengunggah <strong>Invoice (Bukti Tagihan)</strong> dan <strong>Bukti Transfer (Bank/E-Wallet)</strong> untuk menyelesaikan proses.
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-sm font-bold text-gray-700">File Invoice (PDF/JPG/PNG)</label>
                <div 
                  className={`border-2 border-dashed rounded-lg p-4 text-center cursor-pointer transition-colors ${paymentModal.invoiceFile ? 'border-primary bg-blue-50' : 'border-gray-300 hover:border-primary'}`}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <input 
                    type="file" 
                    ref={fileInputRef}
                    className="hidden" 
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={(e) => {
                      if (e.target.files[0]) {
                        setPaymentModal(prev => ({ ...prev, invoiceFile: e.target.files[0] }));
                      }
                    }}
                  />
                  {paymentModal.invoiceFile ? (
                    <div className="flex flex-col items-center gap-2">
                      <div className="text-primary font-medium">{paymentModal.invoiceFile.name}</div>
                      <div className="text-xs text-gray-500">Klik untuk mengganti file</div>
                    </div>
                  ) : (
                    <div className="text-gray-500">
                      <div className="text-3xl mb-2">📄</div>
                      <div className="text-sm">Klik untuk memilih file Invoice</div>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-sm font-bold text-gray-700">Bukti Transfer (PDF/JPG/PNG)</label>
                <div 
                  className={`border-2 border-dashed rounded-lg p-4 text-center cursor-pointer transition-colors ${paymentModal.transferProofFile ? 'border-purple-500 bg-purple-50' : 'border-gray-300 hover:border-purple-500'}`}
                  onClick={() => transferFileInputRef.current?.click()}
                >
                  <input 
                    type="file" 
                    ref={transferFileInputRef}
                    className="hidden" 
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={(e) => {
                      if (e.target.files[0]) {
                        setPaymentModal(prev => ({ ...prev, transferProofFile: e.target.files[0] }));
                      }
                    }}
                  />
                  {paymentModal.transferProofFile ? (
                    <div className="flex flex-col items-center gap-2">
                      <div className="text-purple-600 font-medium">{paymentModal.transferProofFile.name}</div>
                      <div className="text-xs text-gray-500">Klik untuk mengganti file</div>
                    </div>
                  ) : (
                    <div className="text-gray-500">
                      <div className="text-3xl mb-2">💳</div>
                      <div className="text-sm">Klik untuk memilih Bukti Transfer</div>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-2">
                <button 
                  type="button" 
                  onClick={closePaymentModal}
                  className="px-4 py-2 border rounded font-semibold text-gray-600 hover:bg-gray-50"
                  disabled={paymentModal.isSubmitting}
                >Batal</button>
                <button 
                  type="submit" 
                  className="px-4 py-2 border-none rounded font-bold bg-[#27ae60] text-white cursor-pointer hover:bg-green-600 disabled:opacity-50 flex items-center gap-2"
                  disabled={paymentModal.isSubmitting}
                >
                  {paymentModal.isSubmitting ? (
                    <>
                      <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                      Menyimpan...
                    </>
                  ) : 'Kirim & Bayar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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

export default Payment;