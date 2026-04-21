import { useState } from 'react'

export default function TaskList({ tasks, onAdd, onToggle, onDelete, onEdit }) {
  const [input, setInput] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editText, setEditText] = useState('')

  function handleAdd() {
    const trimmed = input.trim()
    if (!trimmed) return
    onAdd(trimmed)
    setInput('')
  }

  function handleAddKey(e) {
    if (e.key === 'Enter') handleAdd()
  }

  function startEdit(task) {
    setEditingId(task.id)
    setEditText(task.text)
  }

  function saveEdit(id) {
    const trimmed = editText.trim()
    if (trimmed) onEdit(id, trimmed)
    setEditingId(null)
  }

  function cancelEdit() {
    setEditingId(null)
  }

  function handleEditKey(e, id) {
    if (e.key === 'Enter') saveEdit(id)
    if (e.key === 'Escape') cancelEdit()
  }

  const done = tasks.filter(t => t.done).length

  return (
    <div className="card">
      <div className="card-header">
        <div className="card-icon purple">✓</div>
        <h2>Tasks</h2>
      </div>

      <div className="task-input-row">
        <input
          type="text"
          placeholder="Add a task…"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleAddKey}
          maxLength={120}
        />
        <button className="btn-primary" onClick={handleAdd}>
          Add
        </button>
      </div>

      {tasks.length === 0 ? (
        <p className="task-empty">No tasks yet — add one above.</p>
      ) : (
        <>
          <ul className="task-list">
            {tasks.map(task => (
              <li key={task.id} className={`task-item${task.done ? ' done' : ''}`}>
                <input
                  type="checkbox"
                  checked={task.done}
                  onChange={() => onToggle(task.id)}
                  disabled={editingId === task.id}
                  aria-label={`Mark "${task.text}" as ${task.done ? 'incomplete' : 'complete'}`}
                />

                {editingId === task.id ? (
                  <input
                    className="task-edit-input"
                    value={editText}
                    onChange={e => setEditText(e.target.value)}
                    onKeyDown={e => handleEditKey(e, task.id)}
                    maxLength={120}
                    autoFocus
                  />
                ) : (
                  <span>{task.text}</span>
                )}

                <div className="task-actions">
                  {editingId === task.id ? (
                    <>
                      <button className="btn-action btn-save" onClick={() => saveEdit(task.id)}>
                        Save
                      </button>
                      <button className="btn-action btn-cancel" onClick={cancelEdit}>
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        className="btn-action btn-edit"
                        onClick={() => startEdit(task)}
                        aria-label={`Edit "${task.text}"`}
                      >
                        Edit
                      </button>
                      <button
                        className="btn-action btn-delete"
                        onClick={() => onDelete(task.id)}
                        aria-label={`Delete "${task.text}"`}
                      >
                        Delete
                      </button>
                    </>
                  )}
                </div>
              </li>
            ))}
          </ul>

          <div className="progress-bar-wrapper">
            <div className="progress-label">
              <span>Progress</span>
              <span>{done} / {tasks.length} done</span>
            </div>
            <div className="progress-bar-track">
              <div
                className="progress-bar-fill"
                style={{ width: `${(done / tasks.length) * 100}%` }}
              />
            </div>
          </div>
        </>
      )}
    </div>
  )
}
