import { useState, useEffect } from 'react'
import './App.css'
import TaskList from './components/TaskList'
import Timer from './components/Timer'
import MusicSearch from './components/MusicSearch'

const STORAGE_KEY = 'study-mode-tasks'

function loadTasks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved ? JSON.parse(saved) : []
  } catch {
    return []
  }
}

let nextId = Math.max(0, ...loadTasks().map(t => t.id)) + 1

export default function App() {
  const [tasks, setTasks] = useState(loadTasks)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
  }, [tasks])

  function addTask(text) {
    setTasks(prev => [...prev, { id: nextId++, text, done: false }])
  }

  function toggleTask(id) {
    setTasks(prev =>
      prev.map(t => (t.id === id ? { ...t, done: !t.done } : t))
    )
  }

  function deleteTask(id) {
    setTasks(prev => prev.filter(t => t.id !== id))
  }

  function editTask(id, newText) {
    setTasks(prev =>
      prev.map(t => (t.id === id ? { ...t, text: newText } : t))
    )
  }

  return (
    <main className="app">
      <header className="header">
        <div className="header-badge">Productivity App</div>
        <h1>Study Mode</h1>
        <p>
          Add tasks, track your progress, and use a timer to stay focused while you study.
        </p>
      </header>

      <TaskList
        tasks={tasks}
        onAdd={addTask}
        onToggle={toggleTask}
        onDelete={deleteTask}
        onEdit={editTask}
      />

      <Timer />
      <MusicSearch />
    </main>
  )
}
