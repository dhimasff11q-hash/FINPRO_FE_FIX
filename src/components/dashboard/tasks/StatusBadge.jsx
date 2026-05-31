import React from 'react';

const StatusBadge = ({ statusChecking }) => {
  const isAcc = statusChecking === 'ACC';
  const isRevisi = statusChecking === 'Revisi';
  
  let bgColor = 'bg-yellow-100 text-yellow-700';
  let text = statusChecking || 'Pending Check';
  let icon = '🟡';

  if (isAcc) {
    bgColor = 'bg-green-100 text-green-700';
    icon = '🟢';
  } else if (isRevisi) {
    bgColor = 'bg-red-100 text-red-700';
    icon = '🔴';
  }

  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-bold whitespace-nowrap flex items-center gap-1.5 ${bgColor}`}>
      <span>{icon}</span> {text}
    </span>
  );
};

export default StatusBadge;
