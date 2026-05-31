import React from 'react';

const ProgressBar = ({ status }) => {
  let bgColor = 'bg-gray-200';
  let barColor = 'bg-gray-400';
  let text = 'Not Started';

  if (status === 'in_progress') {
    bgColor = 'bg-yellow-100';
    barColor = 'bg-yellow-500';
    text = 'On Progress';
  } else if (status === 'completed' || status === 'resolved') {
    bgColor = 'bg-green-100';
    barColor = 'bg-green-500';
    text = 'Resolved';
  }

  return (
    <div className={`w-full ${bgColor} rounded-md h-8 relative flex items-center justify-center overflow-hidden mt-3 mb-3 border ${bgColor.replace('100', '200')}`}>
      {/* Absolute fill for the color block to cover 100% */}
      <div className={`absolute top-0 left-0 h-full w-full ${barColor} opacity-20`} />
      
      {/* Label */}
      <span className={`relative z-10 text-xs font-bold ${barColor.replace('500', '700')}`}>
        {text}
      </span>
    </div>
  );
};

export default ProgressBar;
