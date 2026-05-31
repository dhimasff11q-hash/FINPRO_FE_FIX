import React from 'react';

const PriorityBadge = ({ priority }) => {
  const priorityUpper = (priority || 'MEDIUM').toUpperCase();
  
  let bgClass = 'bg-gray-100 text-gray-700';
  
  if (priorityUpper === 'URGENT') {
    bgClass = 'bg-red-100 text-red-700';
  } else if (priorityUpper === 'HIGH') {
    bgClass = 'bg-orange-100 text-orange-700';
  } else if (priorityUpper === 'MEDIUM') {
    bgClass = 'bg-yellow-100 text-yellow-700';
  } else if (priorityUpper === 'LOW') {
    bgClass = 'bg-green-100 text-green-700';
  }

  return (
    <span className={`text-xs font-bold uppercase px-2 py-0.5 rounded flex items-center w-fit ${bgClass}`}>
      {priorityUpper}
    </span>
  );
};

export default PriorityBadge;
