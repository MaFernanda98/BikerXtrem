import React from 'react';

const ErrorAlert = ({
  title = 'Error',
  message = 'Ocurrió un error al cargar los datos.',
  details,
  onRetry,
}) => {
  return (
    <div className="alert alert-danger" role="alert">
      <h4 className="alert-heading">❌ {title}</h4>
      <p className="mb-1">{message}</p>
      {details && (
        <pre className="text-muted small mb-2" style={{ whiteSpace: 'pre-wrap' }}>
          {typeof details === 'string' ? details : JSON.stringify(details, null, 2)}
        </pre>
      )}
      {onRetry && (
        <button className="btn btn-sm btn-outline-danger" onClick={onRetry}>
          Reintentar
        </button>
      )}
    </div>
  );
};

export default ErrorAlert;