import { useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'daily-task-manager-tasks';

const todayDate = () => new Date().toISOString().slice(0, 10);

function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (error) {
    return [];
  }
}

function saveTasks(tasks) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function App() {
  const [tasks, setTasks] = useState([]);
  const [formData, setFormData] = useState({ title: '', dueDate: todayDate(), details: '' });
  const [selectedDate, setSelectedDate] = useState(todayDate());
  const [editingId, setEditingId] = useState(null);
  const [formError, setFormError] = useState('');
  const [toastMessage, setToastMessage] = useState('');

  useEffect(() => {
    setTasks(loadTasks());
  }, []);

  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  const filteredTasks = useMemo(
    () => tasks.filter((task) => task.dueDate === selectedDate),
    [tasks, selectedDate]
  );

  const handleInput = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const resetForm = () => {
    setFormData({ title: '', dueDate: todayDate(), details: '' });
    setEditingId(null);
    setFormError('');
  };

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(''), 2800);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!formData.title.trim()) {
      setFormError('Please enter a task title before adding.');
      return;
    }

    if (editingId) {
      setTasks((current) =>
        current.map((task) =>
          task.id === editingId
            ? { ...task, title: formData.title.trim(), dueDate: formData.dueDate, details: formData.details.trim() }
            : task
        )
      );
      setToastMessage('Task updated successfully');
    } else {
      const newTask = {
        id: crypto.randomUUID(),
        title: formData.title.trim(),
        dueDate: formData.dueDate,
        details: formData.details.trim(),
        done: false,
        createdAt: new Date().toISOString(),
      };
      setTasks((current) => [newTask, ...current]);
      setToastMessage('Task added successfully');
    }

    setSelectedDate(formData.dueDate);
    resetForm();
  };

  const toggleDone = (taskId) => {
    setTasks((current) =>
      current.map((task) => (task.id === taskId ? { ...task, done: !task.done } : task))
    );
  };

  const handleDelete = (taskId) => {
    setTasks((current) => current.filter((task) => task.id !== taskId));
  };

  const handleEdit = (task) => {
    setEditingId(task.id);
    setFormData({ title: task.title, dueDate: task.dueDate, details: task.details });
  };

  const remainingCount = filteredTasks.filter((task) => !task.done).length;

  return (
    <div className="app-shell">
      <div className="hero-card">
        <div>
          <p className="eyebrow">Daily Task Manager</p>
          <h1>Stay organized, one day at a time</h1>
          <p className="hero-copy">
            Add your daily tasks, mark them complete, edit or delete, and filter by date to keep every day on track.
          </p>
        </div>
        <div className="date-filter-card">
          <label htmlFor="dateFilter">Show tasks for:</label>
          <input
            id="dateFilter"
            type="date"
            value={selectedDate}
            onChange={(event) => setSelectedDate(event.target.value)}
          />
          <span className="badge">{remainingCount} pending</span>
        </div>
      </div>

      <section className="content-grid">
        <form className="task-form glass-panel" onSubmit={handleSubmit}>
          <h2>{editingId ? 'Update task' : 'Add a new task'}</h2>
          <label>
            Task title
            <input
              name="title"
              value={formData.title}
              onChange={(event) => {
                handleInput(event);
                if (formError) setFormError('');
              }}
              placeholder="What do you want to finish today?"
            />
          </label>
          {formError && <p className="form-error">{formError}</p>}

          <label>
            Due date
            <input name="dueDate" type="date" value={formData.dueDate} onChange={handleInput} />
          </label>

          <label>
            Details (optional)
            <textarea
              name="details"
              value={formData.details}
              onChange={handleInput}
              placeholder="Add notes or steps for this task"
            />
          </label>

          <div className="form-actions">
            <button type="submit" className="primary-button" disabled={!formData.title.trim()}>
              {editingId ? 'Save changes' : 'Add task'}
            </button>
            <button type="button" className="secondary-button" onClick={resetForm}>
              Clear
            </button>
          </div>
        </form>

        <div className="task-board glass-panel">
          <div className="board-header">
            <div>
              <h2>Tasks for {selectedDate}</h2>
              <p>{filteredTasks.length} task{filteredTasks.length === 1 ? '' : 's'} scheduled</p>
            </div>
            <button className="secondary-button" onClick={() => setSelectedDate(todayDate())}>
              Today
            </button>
          </div>

          {filteredTasks.length === 0 ? (
            <div className="empty-state">
              <p>No tasks found for this date.</p>
              <small>Use the form to add a quick reminder for your selected day.</small>
            </div>
          ) : (
            <ul className="task-list">
              {filteredTasks.map((task) => (
                <li key={task.id} className={task.done ? 'task-card completed' : 'task-card'}>
                  <label className="task-checkbox">
                    <input type="checkbox" checked={task.done} onChange={() => toggleDone(task.id)} />
                    <span className="task-title">{task.title}</span>
                  </label>
                  {task.details && <p className="task-details">{task.details}</p>}
                  <div className="task-actions">
                    <button className="text-button" onClick={() => handleEdit(task)}>
                      Edit
                    </button>
                    <button className="text-button danger" onClick={() => handleDelete(task.id)}>
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
      {toastMessage && <div className="toast-banner">{toastMessage}</div>}
    </div>
  );
}

export default App;
