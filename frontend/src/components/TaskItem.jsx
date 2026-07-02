import { useState } from 'react';

const statusLabels = {
  pending: 'Pending',
  'in-progress': 'In Progress',
  completed: 'Completed',
};

const priorityLabels = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
};

export default function TaskItem({ task, onEdit, onDelete, onStatusChange }) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleDelete = () => {
    if (confirmDelete) {
      onDelete(task._id);
      setConfirmDelete(false);
    } else {
      setConfirmDelete(true);
      setTimeout(() => setConfirmDelete(false), 3000);
    }
  };

  const getStatusIcon = (status) => {
    if (status === 'completed') return '\u2705';
    if (status === 'in-progress') return '\u{1F504}';
    return '\u{1F4CB}';
  };

  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'completed';

  return (
    <div className={`task-item priority-${task.priority} ${task.status} ${isOverdue ? 'overdue' : ''}`}>
      <div className="task-header">
        <div className="task-status-icon">{getStatusIcon(task.status)}</div>
        <h3 className="task-title">{task.title}</h3>
        <span className={`badge badge-${task.priority}`}>{priorityLabels[task.priority]}</span>
      </div>

      {task.description && <p className="task-description">{task.description}</p>}

      <div className="task-meta">
        <span className={`badge badge-status badge-${task.status}`}>
          {statusLabels[task.status]}
        </span>

        {task.dueDate && (
          <span className={`task-due ${isOverdue ? 'overdue-text' : ''}`}>
            Due: {new Date(task.dueDate).toLocaleDateString()}
            {isOverdue && ' (Overdue)'}
          </span>
        )}

        <span className="task-created">
          Created: {new Date(task.createdAt).toLocaleDateString()}
        </span>
      </div>

      <div className="task-actions">
        <div className="status-toggle">
          {task.status !== 'completed' && (
            <button
              className="btn btn-sm btn-success"
              onClick={() => onStatusChange(task._id, 'completed')}
              title="Mark completed"
            >
              Complete
            </button>
          )}
          {task.status === 'pending' && (
            <button
              className="btn btn-sm btn-info"
              onClick={() => onStatusChange(task._id, 'in-progress')}
              title="Start task"
            >
              Start
            </button>
          )}
          {task.status === 'in-progress' && (
            <button
              className="btn btn-sm btn-warning"
              onClick={() => onStatusChange(task._id, 'pending')}
              title="Move back to pending"
            >
              Reopen
            </button>
          )}
          {task.status === 'completed' && (
            <button
              className="btn btn-sm btn-warning"
              onClick={() => onStatusChange(task._id, 'pending')}
              title="Reopen task"
            >
              Reopen
            </button>
          )}
        </div>

        <div className="action-buttons">
          <button className="btn btn-sm btn-primary" onClick={() => onEdit(task)}>
            Edit
          </button>
          <button
            className={`btn btn-sm ${confirmDelete ? 'btn-danger-outline' : 'btn-danger'}`}
            onClick={handleDelete}
          >
            {confirmDelete ? 'Confirm?' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}
