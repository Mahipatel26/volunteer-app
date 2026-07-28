import { useState } from 'react'
import Registration from './Registration'
import WorkLog from './WorkLog'
import AdminTasks from './AdminTasks'
import TaskList from './TaskList'
import Login from './Login'
import AdminLogin from './AdminLogin'
import AdminDashboard from './AdminDashboard'

function App() {
  const [page, setPage] = useState('register')
  const [selectedTask, setSelectedTask] = useState(null)
  const [activeVolunteer, setActiveVolunteer] = useState(null)
  const [isAdmin, setIsAdmin] = useState(false)

  function handleSelectTask(task) {
    setSelectedTask(task)
    setPage('worklog')
  }

  function handleBackToTasks() {
    setSelectedTask(null)
    setPage('tasks')
  }

  function handleLoginSuccess(volunteer) {
    setActiveVolunteer(volunteer)
    setPage('tasks')
  }

  function handleLogout() {
    setActiveVolunteer(null)
    setPage('login')
  }

  function handleAdminLoginSuccess() {
    setIsAdmin(true)
    setPage('admindashboard')
  }

  function handleAdminLogout() {
    setIsAdmin(false)
    setPage('register')
  }

  function navBtnClass(targetPage) {
    return page === targetPage ? 'active' : ''
  }

  return (
    <div style={{ minHeight: '100vh' }}>
      <nav className="app-nav">
        <button className={navBtnClass('register')} onClick={() => setPage('register')}>
          Register
        </button>

        {activeVolunteer ? (
          <button onClick={handleLogout}>Logout ({activeVolunteer.name})</button>
        ) : (
          <button className={navBtnClass('login')} onClick={() => setPage('login')}>
            Login
          </button>
        )}

        <button className={navBtnClass('tasks')} onClick={() => setPage('tasks')}>
          Tasks
        </button>

        {isAdmin ? (
          <>
            <button className={navBtnClass('admintasks')} onClick={() => setPage('admintasks')}>
              Admin: Tasks
            </button>
            <button className={navBtnClass('admindashboard')} onClick={() => setPage('admindashboard')}>
              Admin: Logs
            </button>
            <button onClick={handleAdminLogout}>Admin Logout</button>
          </>
        ) : (
          <button className={navBtnClass('adminlogin')} onClick={() => setPage('adminlogin')}>
            Admin Login
          </button>
        )}
      </nav>

      {page === 'register' && <Registration />}
      {page === 'login' && <Login onLoginSuccess={handleLoginSuccess} />}
      {page === 'tasks' && <TaskList onSelectTask={handleSelectTask} />}
      {page === 'worklog' && (
        <WorkLog task={selectedTask} onBack={handleBackToTasks} volunteer={activeVolunteer} />
      )}
      {page === 'adminlogin' && <AdminLogin onAdminLoginSuccess={handleAdminLoginSuccess} />}
      {page === 'admintasks' && isAdmin && <AdminTasks />}
      {page === 'admindashboard' && isAdmin && <AdminDashboard />}
    </div>
  )
}

export default App