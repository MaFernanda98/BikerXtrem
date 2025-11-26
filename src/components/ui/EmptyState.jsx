import React from 'react';

const EmptyState = ({
  title = 'Sin datos',
  message = 'No hay información disponible',
  icon = '😕',
  actions = null,
  centered = true,
}) => {
  const content = (
    <div className="alert alert-info" role="alert">
      <h4 className="alert-heading">{icon} {title}</h4>
      <p className="mb-0">{message}</p>
      {actions && <div className="mt-3">{actions}</div>}
    </div>
  );

  if (!centered) return content;

  return (
    <div className="text-center py-5">
      {content}
    </div>
  );
};

export default EmptyState;