import TaskItem from './TaskItem';

export default function TaskList({ tasks, onEdit, onDelete, onStatusChange, loading }) {
  if (loading) {
    return <div className="loading">Loading tasks...</div>;
  }

  if (!tasks || tasks.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon">{'\u{1F4CB}'}</div>
        <h3>No tasks found</h3>
        <p>Create a new task to get started!</p>
      </div>
    );
  }

  return (
    <div className="task-list">
      {tasks.map((task) => (
        <TaskItem
          key={task._id}
          task={task}
          onEdit={onEdit}
          onDelete={onDelete}
          onStatusChange={onStatusChange}
        />
      ))}
    </div>
  );
}
