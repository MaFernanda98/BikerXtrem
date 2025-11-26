import React from 'react';

const sizeMap = {
  sm: { w: '2rem', h: '2rem' },
  md: { w: '3rem', h: '3rem' },
  lg: { w: '4rem', h: '4rem' },
};

const Loader = ({ size = 'md', centered = true, label = 'Cargando...' }) => {
  const dims = sizeMap[size] || sizeMap.md;
  const spinner = (
    <div className="spinner-border text-primary" role="status" style={{ width: dims.w, height: dims.h }}>
      <span className="visually-hidden">{label}</span>
    </div>
  );

  if (!centered) return spinner;

  return (
    <div className="d-flex justify-content-center align-items-center py-5">
      {spinner}
    </div>
  );
};

export default Loader;