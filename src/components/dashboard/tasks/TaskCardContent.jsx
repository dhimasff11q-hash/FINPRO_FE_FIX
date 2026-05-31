import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ProgressBar from './ProgressBar';
import PriorityBadge from './PriorityBadge';
import CategoryBadge from './CategoryBadge';
import { Calendar, User, AlignLeft, Link, Paperclip, MessageSquare } from 'lucide-react';
import { uploadAttachment, deleteAttachment } from '../../../services/apiService';

const TaskCardContent = ({
  task,
  editState,
  isExpanded,
  currentUser,
  handleInputChange,
  handleAutoSave,
  onOpenRevision
}) => {
  const [localAttachments, setLocalAttachments] = useState(task.attachments || []);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    setLocalAttachments(task.attachments || []);
  }, [task.attachments]);

  const handleFileUpload = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    
    setIsUploading(true);
    try {
      for (let i = 0; i < files.length; i++) {
        const rawAtt = await uploadAttachment(task.id, files[i]);
        const formattedAtt = {
          id: rawAtt.id,
          name: rawAtt.file_name,
          size: rawAtt.file_size > 1024 * 1024 
            ? (rawAtt.file_size / (1024 * 1024)).toFixed(1) + ' MB' 
            : (rawAtt.file_size / 1024).toFixed(0) + ' KB',
          fileUrl: rawAtt.file_url,
          uploadedBy: rawAtt.uploader ? rawAtt.uploader.name : 'System',
          uploadedAt: rawAtt.created_at ? rawAtt.created_at.split('T')[0] : ''
        };
        setLocalAttachments(prev => [...prev, formattedAtt]);
      }
    } catch (err) {
      alert('Gagal mengunggah berkas: ' + err.message);
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  const handleDeleteFile = async (attachmentId) => {
    if (!window.confirm('Hapus lampiran ini?')) return;
    try {
      await deleteAttachment(attachmentId);
      setLocalAttachments(prev => prev.filter(a => a.id !== attachmentId));
    } catch (err) {
      alert('Gagal menghapus berkas: ' + err.message);
    }
  };
  const currentStatus = editState.status || task.status;
  const currentPriority = editState.priority || task.priority || 'MEDIUM';

  const isOverdue = (deadlineStr, taskStatus) => {
    if (!deadlineStr || taskStatus === 'completed' || taskStatus === 'resolved') return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const deadline = new Date(deadlineStr);
    deadline.setHours(0, 0, 0, 0);
    return deadline < today;
  };

  const overdue = isOverdue(task.deadline, currentStatus);

  return (
    <div className="flex flex-col">
      {/* Task Title */}
      <div className="mb-2">
        <h3 className="text-lg font-bold text-gray-900 leading-tight">
          {task.title}
        </h3>
      </div>

      {/* Progress Section */}
      <ProgressBar status={currentStatus} />

      {/* Bottom Information Section */}
      <div className="flex flex-col gap-2 mt-2">
        {/* Row 1: Deadline | Priority */}
        <div className="flex justify-between items-center bg-gray-50 p-2 rounded text-sm gap-2">
          <div className={`flex items-center gap-1.5 shrink-0 ${overdue ? `text-red-500 font-bold ${!isExpanded ? 'animate-pulse' : ''}` : 'text-gray-600'}`}>
            <Calendar size={16} />
            <span className="truncate">{overdue && '⚠ '} {task.deadline || '-'}</span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-gray-500">🔥</span>
            <PriorityBadge priority={currentPriority} />
          </div>
        </div>

        {/* Row 2: Category | Worker */}
        <div className="flex justify-between items-center bg-gray-50 p-2 rounded text-sm gap-2">
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-gray-500">🎨</span>
            <CategoryBadge category={task.category} />
          </div>
          <div className="flex items-center gap-1.5 text-gray-600 font-medium flex-1 min-w-0 justify-end">
            <User size={14} className="shrink-0" />
            <span className="truncate text-right" title={task.assigneeName}>
              {task.assigneeName}
            </span>
          </div>
        </div>
      </div>

      {/* Expanded Content */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="overflow-hidden mt-4"
          >
            <div className="border-t border-gray-100 pt-4 flex flex-col gap-5 text-sm" onClick={(e) => e.stopPropagation()}>
              
              {/* INFORMASI */}
              <div>
                <h4 className="font-bold text-gray-700 mb-2 flex items-center gap-2 uppercase text-xs">
                  <AlignLeft size={14} /> Informasi
                </h4>
                <div className="grid grid-cols-[80px_1fr] gap-y-2 text-gray-600 bg-gray-50 p-3 rounded-lg border border-gray-100">
                  <div className="font-medium text-gray-500">Worker</div>
                  <div className="font-semibold text-gray-800">{task.assigneeName}</div>
                  
                  <div className="font-medium text-gray-500">Deadline</div>
                  <div>
                    {currentUser.role === 'admin' ? (
                      <input
                        type="date"
                        value={editState.deadline}
                        onChange={(e) => {
                          const val = e.target.value;
                          handleInputChange(task.id, 'deadline', val);
                          handleAutoSave(task.id, task.projectId, 'deadline', val);
                        }}
                        className="p-1 rounded border border-gray-300 text-xs w-full max-w-[150px] focus:border-blue-500 outline-none"
                      />
                    ) : (
                      <span className={`font-semibold text-gray-800 ${overdue ? 'text-red-500' : ''}`}>
                        {task.deadline || '-'}
                      </span>
                    )}
                  </div>
                  
                  <div className="font-medium text-gray-500">Priority</div>
                  <div>
                    {currentUser.role === 'admin' ? (
                      <select
                        value={currentPriority.toUpperCase()}
                        onChange={(e) => {
                          const val = e.target.value;
                          handleInputChange(task.id, 'priority', val);
                          handleAutoSave(task.id, task.projectId, 'priority', val);
                        }}
                        className="p-1 rounded border border-gray-300 text-xs w-full max-w-[150px] focus:border-blue-500 outline-none"
                      >
                        <option value="LOW">Low</option>
                        <option value="MEDIUM">Medium</option>
                        <option value="HIGH">High</option>
                        <option value="URGENT">Urgent</option>
                      </select>
                    ) : (
                      <span className="font-semibold text-gray-800">{currentPriority.charAt(0).toUpperCase() + currentPriority.slice(1).toLowerCase()}</span>
                    )}
                  </div>
                  
                  <div className="font-medium text-gray-500">Category</div>
                  <div className="font-semibold text-gray-800">{task.category || '-'}</div>

                  <div className="font-medium text-gray-500">Status</div>
                  <div>
                    {currentUser.role === 'worker' ? (
                      <select
                        value={currentStatus === 'completed' ? 'resolved' : currentStatus}
                        onChange={(e) => {
                          const val = e.target.value;
                          handleInputChange(task.id, 'status', val);
                          handleAutoSave(task.id, task.projectId, 'status', val);
                        }}
                        className="p-1 rounded border border-gray-300 text-xs w-full max-w-[150px] focus:border-blue-500 outline-none"
                      >
                        <option value="not_started">Not Started</option>
                        <option value="in_progress">On Progress</option>
                        <option value="resolved">Resolved</option>
                      </select>
                    ) : (
                      <select
                        className="p-1 rounded border border-gray-300 text-xs w-full max-w-[150px] focus:border-blue-500 outline-none disabled:opacity-50"
                        value={editState.statusChecking || ''}
                        disabled={task.status !== 'resolved' && task.status !== 'completed'}
                        onChange={(e) => {
                          const val = e.target.value;
                          handleInputChange(task.id, 'statusChecking', val);
                          handleAutoSave(task.id, task.projectId, 'statusChecking', val);
                        }}
                      >
                        <option value="" disabled>Pending Check</option>
                        <option value="ACC">ACC</option>
                        <option value="Revisi">Revisi</option>
                      </select>
                    )}
                  </div>
                </div>
              </div>

              {/* DESKRIPSI */}
              <div>
                <h4 className="font-bold text-gray-700 mb-2 flex items-center gap-2 uppercase text-xs">
                  <AlignLeft size={14} /> Deskripsi
                </h4>
                <div className="text-gray-600 bg-gray-50 p-3 rounded-lg border border-gray-100 whitespace-pre-wrap">
                  {task.description || <span className="italic text-gray-400">Tidak ada deskripsi.</span>}
                </div>
              </div>

              {/* REFERENCE */}
              <div>
                <h4 className="font-bold text-gray-700 mb-2 flex items-center gap-2 uppercase text-xs">
                  <Link size={14} /> Reference
                </h4>
                <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                  {task.projectObj?.referenceLink ? (
                    <a 
                      href={task.projectObj.referenceLink} 
                      target="_blank" 
                      rel="noreferrer" 
                      className="text-blue-600 hover:underline font-medium flex items-center gap-2"
                    >
                      Buka Referensi Link
                    </a>
                  ) : (
                    <span className="italic text-gray-400">Tidak ada link referensi.</span>
                  )}
                </div>
              </div>

              {/* ATTACHMENT */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <h4 className="font-bold text-gray-700 flex items-center gap-2 uppercase text-xs">
                    <Paperclip size={14} /> Attachment
                  </h4>
                  <label className={`bg-primary text-white border-none px-3 py-1 rounded-lg text-[10px] font-bold cursor-pointer hover:opacity-90 transition-opacity flex items-center gap-1 shadow-sm ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}`}>
                    {isUploading ? '⏳ Uploading...' : '📎 Add File'}
                    <input
                      type="file"
                      className="hidden"
                      multiple
                      disabled={isUploading}
                      onChange={handleFileUpload}
                    />
                  </label>
                </div>
                
                <div className="flex flex-col gap-2">
                  {localAttachments && localAttachments.length > 0 ? (
                    localAttachments.map(att => (
                      <div key={att.id} className="bg-gray-50 p-2 rounded-lg border border-gray-100 flex justify-between items-center text-xs">
                        <div className="flex-1 overflow-hidden pr-2">
                          <a 
                            href={att.fileUrl} 
                            target="_blank" 
                            rel="noreferrer" 
                            className="text-blue-600 hover:underline font-medium truncate block"
                            title={att.name}
                          >
                            {att.name}
                          </a>
                          <div className="text-[10px] text-gray-400 mt-0.5">
                            {att.size} • Oleh: {att.uploadedBy}
                          </div>
                        </div>
                        {(currentUser.role === 'admin' || att.uploadedBy === currentUser.name) && (
                          <button
                            type="button"
                            className="bg-red-50 text-red-500 hover:bg-red-100 px-2 py-1 rounded border-none cursor-pointer text-[10px] font-bold"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteFile(att.id);
                            }}
                          >
                            Hapus
                          </button>
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                      <span className="italic text-gray-400">Tidak ada lampiran.</span>
                    </div>
                  )}
                </div>
              </div>

              {/* DETAIL REVISI */}
              <div>
                <h4 className="font-bold text-gray-700 mb-2 flex items-center gap-2 uppercase text-xs">
                  <MessageSquare size={14} /> Detail Revisi
                </h4>
                <div className="bg-gray-50 p-4 rounded-lg border border-gray-100 flex flex-col gap-3">
                  {task.revisionDetail ? (
                    <div className="text-gray-600 whitespace-pre-wrap text-sm border-l-2 border-orange-400 pl-3 italic bg-white p-2 rounded">
                      {task.revisionDetail}
                    </div>
                  ) : (
                    <span className="italic text-gray-400 text-sm">Tidak ada catatan revisi.</span>
                  )}
                  
                  <button
                    type="button"
                    onClick={() => onOpenRevision(task)}
                    className={`px-4 py-2 rounded-lg text-xs font-bold cursor-pointer transition-colors w-full text-center ${
                      task.revisionDetail 
                        ? 'bg-orange-100 text-orange-700 hover:bg-orange-200 border border-orange-200' 
                        : currentUser.role === 'admin'
                          ? 'bg-blue-50 text-blue-600 hover:bg-blue-100 border border-blue-200'
                          : 'bg-gray-100 text-gray-500 cursor-not-allowed'
                    }`}
                    disabled={!task.revisionDetail && currentUser.role !== 'admin'}
                  >
                    {task.revisionDetail 
                      ? (currentUser.role === 'admin' ? '📝 Edit Detail Revisi' : '🔍 Review Revisi')
                      : (currentUser.role === 'admin' ? '➕ Tambah Catatan Revisi' : 'Tidak ada revisi untuk direview')}
                  </button>
                </div>
              </div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default TaskCardContent;
