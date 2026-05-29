import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { signOut, getCurrentUser } from '../services/auth'
import { getTasks, createTask, updateTask, deleteTask } from '../services/api'

export default function Dashboard({ onLogout }) {
  const [tasks, setTasks] = useState([])
  const [newTask, setNewTask] = useState('')
  const [newPriority, setNewPriority] = useState('medium')
  const [newDueDate, setNewDueDate] = useState('')
  const [loading, setLoading] = useState(true)
  const [adding, setAdding] = useState(false)
  const [filter, setFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [editId, setEditId] = useState(null)
  const [editText, setEditText] = useState('')
  const navigate = useNavigate()

  const user = getCurrentUser()

  useEffect(() => {
    loadTasks()
  }, [])

  const loadTasks = async () => {
    try {
      setLoading(true)
      const data = await getTasks()
      const raw = data?.tasks || data || []
      const processed = (Array.isArray(raw) ? raw : []).map(task => {
        // Handle corrupted DB entries where description was saved as an object
        const isBadFormat = typeof task.description === 'object' && task.description !== null;
        return {
          ...task,
          priority: isBadFormat ? task.description.priority : task.priority,
          dueDate: isBadFormat ? task.description.dueDate : task.dueDate,
          notes: isBadFormat ? task.description.notes : task.notes,
          description: isBadFormat ? (task.description.description || 'Untitled') : (task.description || 'Untitled')
        }
      })
      setTasks(processed)
    } catch (err) {
      console.error('Failed to load tasks:', err)
      if (err.message?.includes('No user')) {
        navigate('/login')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleAddTask = async (e) => {
    e.preventDefault()
    if (!newTask.trim()) return

    setAdding(true)
    try {
      const result = await createTask({
        description: newTask.trim(),
        priority: newPriority,
        dueDate: newDueDate || null,
      })
      if (result?.task) {
        setTasks((prev) => [result.task, ...prev])
      }
      setNewTask('')
      setNewPriority('medium')
      setNewDueDate('')
    } catch (err) {
      console.error('Failed to add task:', err)
    } finally {
      setAdding(false)
    }
  }

  const handleToggle = async (task) => {
    const newStatus = task.status === 'completed' ? 'active' : 'completed'
    try {
      await updateTask(task.taskId, { status: newStatus })
      setTasks((prev) =>
        prev.map((t) =>
          t.taskId === task.taskId ? { ...t, status: newStatus } : t
        )
      )
    } catch (err) {
      console.error('Failed to update task:', err)
    }
  }

  const handleDelete = async (taskId) => {
    try {
      await deleteTask(taskId)
      setTasks((prev) => prev.filter((t) => t.taskId !== taskId))
    } catch (err) {
      console.error('Failed to delete task:', err)
    }
  }

  const handleEdit = (task) => {
    setEditId(task.taskId)
    setEditText(task.description || '')
  }

  const handleSaveEdit = async (taskId) => {
    if (!editText.trim()) return
    try {
      await updateTask(taskId, { description: editText.trim() })
      setTasks((prev) =>
        prev.map((t) =>
          t.taskId === taskId ? { ...t, description: editText.trim() } : t
        )
      )
      setEditId(null)
      setEditText('')
    } catch (err) {
      console.error('Failed to edit task:', err)
    }
  }

  const handleLogout = () => {
    signOut()
    if (onLogout) onLogout()
    navigate('/login')
  }

  // Safe date formatter
  const formatDate = (dateStr) => {
    if (!dateStr) return ''
    try {
      return new Date(dateStr).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
      })
    } catch {
      return ''
    }
  }

  // Due date display
  const formatDueDate = (dateStr) => {
    if (!dateStr) return ''
    try {
      const due = new Date(dateStr)
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      const dueDateNorm = new Date(due)
      dueDateNorm.setHours(0, 0, 0, 0)

      const tomorrow = new Date(today)
      tomorrow.setDate(tomorrow.getDate() + 1)

      if (dueDateNorm.getTime() === today.getTime()) return '📅 Today'
      if (dueDateNorm.getTime() === tomorrow.getTime()) return '📅 Tomorrow'
      if (dueDateNorm < today) return '⚠️ Overdue'
      return '📅 ' + formatDate(dateStr)
    } catch {
      return ''
    }
  }

  const isDueDateOverdue = (dateStr) => {
    if (!dateStr) return false
    try {
      const due = new Date(dateStr)
      due.setHours(0, 0, 0, 0)
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      return due < today
    } catch {
      return false
    }
  }

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return '#ef4444'
      case 'medium': return '#f59e0b'
      case 'low': return '#22c55e'
      default: return 'transparent'
    }
  }

  // Search + status filtering
  const filteredTasks = tasks.filter((task) => {
    if (filter === 'active') { if (task.status === 'completed') return false }
    if (filter === 'completed') { if (task.status !== 'completed') return false }

    if (searchQuery.trim()) {
      const desc = (task.description || '').toLowerCase()
      if (!desc.includes(searchQuery.toLowerCase())) return false
    }
    return true
  })

  const completedCount = tasks.filter((t) => t.status === 'completed').length
  const activeCount = tasks.length - completedCount

  return (
    <div className="dashboard">
      {/* Header */}
      <header className="dashboard-header">
        <div className="header-left">
          <div className="logo">
            <span className="logo-icon">✦</span>
            <span className="logo-text">TaskMate</span>
          </div>
        </div>
        <div className="header-right">
          <span className="user-greeting" id="user-greeting">
            Hi, <strong>{user?.getUsername() || 'User'}</strong>
          </span>
          <button
            onClick={handleLogout}
            className="btn btn-ghost"
            id="logout-btn"
          >
            Sign Out
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="dashboard-main">
        {/* Stats Cards */}
        <div className="stats-row">
          <div className="stat-card">
            <div className="stat-number">{tasks.length}</div>
            <div className="stat-label">Total Tasks</div>
          </div>
          <div className="stat-card stat-active">
            <div className="stat-number">{activeCount}</div>
            <div className="stat-label">Active</div>
          </div>
          <div className="stat-card stat-completed">
            <div className="stat-number">{completedCount}</div>
            <div className="stat-label">Completed</div>
          </div>
        </div>

        {/* Search Bar */}
        <div className="search-bar" style={{ marginBottom: '1rem' }}>
          <input
            type="text"
            placeholder="🔍 Search tasks..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="task-input"
            style={{ width: '100%' }}
          />
        </div>

        {/* Add Task */}
        <form onSubmit={handleAddTask} className="add-task-form" id="add-task-form">
          <input
            type="text"
            id="task-input"
            placeholder="What needs to be done?"
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            disabled={adding}
            className="task-input"
          />
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <select
              value={newPriority}
              onChange={(e) => setNewPriority(e.target.value)}
              className="task-input"
              style={{ padding: '0.5rem', width: 'auto', minWidth: '90px' }}
            >
              <option value="low">🟢 Low</option>
              <option value="medium">🟡 Med</option>
              <option value="high">🔴 High</option>
            </select>
            <input
              type="date"
              value={newDueDate}
              onChange={(e) => setNewDueDate(e.target.value)}
              className="task-input"
              style={{ padding: '0.5rem', width: 'auto' }}
            />
            <button
              type="submit"
              id="add-task-btn"
              className="btn btn-primary add-btn"
              disabled={adding || !newTask.trim()}
            >
              {adding ? (
                <span className="spinner"></span>
              ) : (
                <span>+ Add</span>
              )}
            </button>
          </div>
        </form>

        {/* Filters */}
        <div className="filter-bar" id="filter-bar">
          {['all', 'active', 'completed'].map((f) => (
            <button
              key={f}
              className={`filter-btn ${filter === f ? 'active' : ''}`}
              onClick={() => setFilter(f)}
              id={`filter-${f}`}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        {/* Task List */}
        <div className="task-list" id="task-list">
          {loading ? (
            <div className="loading-state">
              <div className="spinner large"></div>
              <p>Loading your tasks...</p>
            </div>
          ) : filteredTasks.length === 0 ? (
            <div className="empty-state" id="empty-state">
              <div className="empty-icon">📋</div>
              <h3>
                {filter === 'all'
                  ? 'No tasks yet'
                  : filter === 'active'
                  ? 'No active tasks'
                  : 'No completed tasks'}
              </h3>
              <p>
                {filter === 'all'
                  ? 'Add your first task above to get started!'
                  : 'Tasks will appear here when available'}
              </p>
            </div>
          ) : (
            filteredTasks.map((task, index) => (
              <div
                key={task.taskId || index}
                className={`task-card ${task.status === 'completed' ? 'completed' : ''}`}
                style={{ animationDelay: `${index * 0.05}s` }}
                id={`task-${task.taskId}`}
              >
                <button
                  className={`checkbox ${task.status === 'completed' ? 'checked' : ''}`}
                  onClick={() => handleToggle(task)}
                  aria-label={`Mark ${task.description || 'task'} as ${task.status === 'completed' ? 'active' : 'completed'}`}
                >
                  {task.status === 'completed' && (
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                      <path d="M2 7L5.5 10.5L12 3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  )}
                </button>

                {editId === task.taskId ? (
                  <div className="edit-row">
                    <input
                      type="text"
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSaveEdit(task.taskId)}
                      className="edit-input"
                      autoFocus
                    />
                    <button
                      className="btn btn-small btn-primary"
                      onClick={() => handleSaveEdit(task.taskId)}
                    >
                      Save
                    </button>
                    <button
                      className="btn btn-small btn-ghost"
                      onClick={() => setEditId(null)}
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <div style={{ flex: 1 }}>
                    <span className="task-text">{task.description || 'Untitled'}</span>
                    <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.3rem', flexWrap: 'wrap' }}>
                      {task.priority && (
                        <span style={{
                          display: 'inline-block',
                          padding: '2px 8px',
                          borderRadius: '4px',
                          fontSize: '0.65rem',
                          fontWeight: 600,
                          backgroundColor: getPriorityColor(task.priority),
                          color: '#fff',
                          textTransform: 'uppercase'
                        }}>
                          {task.priority}
                        </span>
                      )}
                      {task.dueDate && (
                        <span style={{
                          display: 'inline-block',
                          padding: '2px 8px',
                          borderRadius: '4px',
                          fontSize: '0.65rem',
                          fontWeight: 600,
                          backgroundColor: isDueDateOverdue(task.dueDate) ? '#ef4444' : '#6366f1',
                          color: '#fff',
                        }}>
                          {formatDueDate(task.dueDate)}
                        </span>
                      )}
                    </div>
                  </div>
                )}

                <div className="task-actions">
                  <span className="task-date">
                    {formatDate(task.createdAt)}
                  </span>
                  {editId !== task.taskId && (
                    <>
                      <button
                        className="action-btn edit-btn"
                        onClick={() => handleEdit(task)}
                        aria-label="Edit task"
                      >
                        ✏️
                      </button>
                      <button
                        className="action-btn delete-btn"
                        onClick={() => handleDelete(task.taskId)}
                        aria-label="Delete task"
                      >
                        🗑️
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  )
}
