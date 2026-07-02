import { useState, useEffect, useCallback } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import { getTasks, createTask, updateTask, deleteTask } from './services/api';
import TaskList from './components/TaskList';
import TaskForm from './components/TaskForm';
import './App.css';

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [filters, setFilters] = useState({ status: '', priority: '', sort: '', search: '' });

  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);
      const params = {};
      if (filters.status) params.status = filters.status;
      if (filters.priority) params.priority = filters.priority;
      if (filters.sort) params.sort = filters.sort;
      if (filters.search) params.search = filters.search;
      const { data } = await getTasks(params);
      setTasks(data.data);
    } catch (err) {
      toast.error('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleCreate = async (formData) => {
    try {
      const { data } = await createTask(formData);
      setTasks((prev) => [data.data, ...prev]);
      setShowForm(false);
      toast.success('Task created successfully');
    } catch (err) {
      const msg = err.response?.data?.errors?.[0]?.msg || 'Failed to create task';
      toast.error(msg);
    }
  };

  const handleUpdate = async (formData) => {
    try {
      const { data } = await updateTask(editingTask._id, formData);
      setTasks((prev) => prev.map((t) => (t._id === data.data._id ? data.data : t)));
      setEditingTask(null);
      setShowForm(false);
      toast.success('Task updated successfully');
    } catch (err) {
      const msg = err.response?.data?.errors?.[0]?.msg || 'Failed to update task';
      toast.error(msg);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteTask(id);
      setTasks((prev) => prev.filter((t) => t._id !== id));
      toast.success('Task deleted successfully');
    } catch (err) {
      toast.error('Failed to delete task');
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      const { data } = await updateTask(id, { status: newStatus });
      setTasks((prev) => prev.map((t) => (t._id === data.data._id ? data.data : t)));
      toast.success(`Task marked as ${newStatus}`);
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  const handleEdit = (task) => {
    setEditingTask(task);
    setShowForm(true);
  };

  const handleFormSubmit = (formData) => {
    if (editingTask) {
      handleUpdate(formData);
    } else {
      handleCreate(formData);
    }
  };

  const handleCancel = () => {
    setEditingTask(null);
    setShowForm(false);
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const clearFilters = () => {
    setFilters({ status: '', priority: '', sort: '', search: '' });
  };

  const hasActiveFilters = Object.values(filters).some((v) => v !== '');

  return (
    <div className="app">
      <Toaster position="top-right" toastOptions={{ duration: 3000 }} />

      <header className="app-header">
        <div className="container">
          <h1>{'\u{1F4CB}'} Task Tracker</h1>
          <p className="subtitle">Manage your tasks efficiently</p>
        </div>
      </header>

      <main className="container">
        <div className="toolbar">
          <button
            className={`btn btn-primary ${showForm ? 'btn-active' : ''}`}
            onClick={() => {
              setShowForm(!showForm);
              if (showForm) setEditingTask(null);
            }}
          >
            {showForm ? 'Close Form' : '+ New Task'}
          </button>
        </div>

        {showForm && (
          <div className="form-wrapper">
            <TaskForm
              onSubmit={handleFormSubmit}
              editingTask={editingTask}
              onCancel={handleCancel}
            />
          </div>
        )}

        <div className="filters">
          <input
            type="text"
            name="search"
            placeholder="Search tasks..."
            value={filters.search}
            onChange={handleFilterChange}
            className="search-input"
          />
          <select name="status" value={filters.status} onChange={handleFilterChange}>
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
          <select name="priority" value={filters.priority} onChange={handleFilterChange}>
            <option value="">All Priority</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
          <select name="sort" value={filters.sort} onChange={handleFilterChange}>
            <option value="">Sort: Latest</option>
            <option value="dueDate">Sort: Due Date</option>
            <option value="priority">Sort: Priority</option>
            <option value="title">Sort: Title</option>
          </select>
          {hasActiveFilters && (
            <button className="btn btn-sm btn-secondary" onClick={clearFilters}>
              Clear Filters
            </button>
          )}
        </div>

        <div className="task-count">
          {!loading && <span>{tasks.length} task{tasks.length !== 1 ? 's' : ''} found</span>}
        </div>

        <TaskList
          tasks={tasks}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onStatusChange={handleStatusChange}
          loading={loading}
        />
      </main>

      <footer className="app-footer">
        <div className="container">
          <p>Task Tracker &copy; {new Date().getFullYear()}</p>
        </div>
      </footer>
    </div>
  );
}
