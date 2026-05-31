import React from 'react';

const CategoryBadge = ({ category }) => {
  return (
    <span className="text-xs font-bold uppercase bg-blue-100 text-blue-700 px-2 py-0.5 rounded flex items-center w-fit">
      {category || 'Uncategorized'}
    </span>
  );
};

export default CategoryBadge;
