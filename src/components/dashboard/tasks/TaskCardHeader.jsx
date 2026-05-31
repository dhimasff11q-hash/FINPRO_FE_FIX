import React from 'react';
import StatusBadge from './StatusBadge';

const TaskCardHeader = ({ brandName, statusChecking, onEditProject, projectObj }) => {
  return (
    <div className="flex justify-between items-start gap-4 mb-3">
      <div 
        className="text-sm font-bold text-gray-800 cursor-pointer hover:text-blue-600 flex-1 min-w-0 truncate"
        onClick={(e) => {
          e.stopPropagation();
          onEditProject(projectObj);
        }}
        title={brandName}
      >
        {brandName}
      </div>
      <div className="shrink-0" onClick={(e) => e.stopPropagation()}>
        <StatusBadge statusChecking={statusChecking} />
      </div>
    </div>
  );
};

export default TaskCardHeader;
