import React, { useState } from 'react';
import TaskCardHeader from './TaskCardHeader';
import TaskCardContent from './TaskCardContent';

const TaskCard = ({
  task,
  editState,
  currentUser,
  handleInputChange,
  handleAutoSave,
  onEditProject,
  onOpenRevision
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const toggleExpand = () => setIsExpanded(!isExpanded);

  const isOverdue = (deadlineStr, taskStatus) => {
    if (!deadlineStr || taskStatus === 'completed' || taskStatus === 'resolved') return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const deadline = new Date(deadlineStr);
    deadline.setHours(0, 0, 0, 0);
    return deadline < today;
  };

  const currentStatus = editState.status || task.status;
  const overdue = isOverdue(task.deadline, currentStatus);
  const currentPriority = (editState.priority || task.priority || 'MEDIUM').toUpperCase();

  let borderTopCol = 'border-t-blue-500';
  if (currentPriority === 'LOW') borderTopCol = 'border-t-green-500';
  if (currentPriority === 'HIGH') borderTopCol = 'border-t-orange-500';
  if (currentPriority === 'URGENT') borderTopCol = 'border-t-red-500';

  if (overdue) {
    borderTopCol = isExpanded ? 'border-t-red-600' : 'border-t-red-600 animate-pulse';
  }

  return (
    <div 
      className={`bg-white rounded-xl shadow-sm border border-gray-200 border-t-4 ${borderTopCol} p-5 cursor-pointer hover:shadow-md transition-shadow duration-200`}
      onClick={toggleExpand}
    >
      <TaskCardHeader 
        brandName={task.clientName} 
        statusChecking={editState.statusChecking || task.statusChecking}
        onEditProject={onEditProject}
        projectObj={task.projectObj}
      />
      <TaskCardContent 
        task={task}
        editState={editState}
        isExpanded={isExpanded}
        currentUser={currentUser}
        handleInputChange={handleInputChange}
        handleAutoSave={handleAutoSave}
        onOpenRevision={onOpenRevision}
      />
    </div>
  );
};

export default TaskCard;
