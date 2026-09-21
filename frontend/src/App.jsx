import { useState } from 'react'

const algorithms = [
  { name: 'FCFS', desc: 'First Come, First Served — processes execute in arrival order.' },
  { name: 'SJF', desc: 'Shortest Job First — picks the process with the smallest burst time.' },
  { name: 'SRTF', desc: 'Shortest Remaining Time First — preemptive version of SJF.' },
  { name: 'Priority', desc: 'Priority Scheduling — highest-priority process runs first.' },
  { name: 'Round Robin', desc: 'Round Robin — each process gets a fixed time quantum in rotation.' },
]

const createProcess = ({ pid, arrivalTime, burstTime, priority }) => ({
  pid,
  arrivalTime,
  burstTime,
  priority,
  remainingTime: burstTime,
  startTime: null,
  completionTime: null,
  waitingTime: 0,
  turnaroundTime: 0,
  responseTime: 0,
  status: 'NEW',
})

const EXAMPLE_PROCESSES = [
  createProcess({ pid: 'P1', arrivalTime: 0, burstTime: 7, priority: 2 }),
  createProcess({ pid: 'P2', arrivalTime: 1, burstTime: 4, priority: 1 }),
  createProcess({ pid: 'P3', arrivalTime: 2, burstTime: 5, priority: 3 }),
  createProcess({ pid: 'P4', arrivalTime: 3, burstTime: 2, priority: 2 }),
]

function App() {
  /* ── Process Manager State ── */
  const [processes, setProcesses] = useState([])
  const [nextId, setNextId] = useState(1)
  const [arrivalTime, setArrivalTime] = useState('')
  const [burstTime, setBurstTime] = useState('')
  const [priority, setPriority] = useState('')
  const [error, setError] = useState('')

  /* ── Handlers ── */
  const addProcess = () => {
    const at = Number(arrivalTime)
    const bt = Number(burstTime)
    const pr = Number(priority)

    // Validation
    if (arrivalTime === '' || burstTime === '' || priority === '') {
      setError('All fields are required.')
      return
    }
    if (isNaN(at) || isNaN(bt) || isNaN(pr)) {
      setError('Please enter valid numeric values.')
      return
    }
    if (at < 0) {
      setError('Arrival Time must be ≥ 0.')
      return
    }
    if (bt <= 0) {
      setError('Burst Time must be > 0.')
      return
    }
    if (pr < 0) {
      setError('Priority must be ≥ 0.')
      return
    }

    setError('')
    const newProcess = createProcess({
      pid: `P${nextId}`,
      arrivalTime: at,
      burstTime: bt,
      priority: pr,
    })
    setProcesses((prev) => [...prev, newProcess])
    setNextId((prev) => prev + 1)

    // Reset form
    setArrivalTime('')
    setBurstTime('')
    setPriority('')
  }

  const deleteProcess = (pid) => {
    setProcesses((prev) => prev.filter((p) => p.pid !== pid))
  }

  const clearAll = () => {
    setProcesses([])
    setNextId(1)
    setError('')
  }

  const loadExample = () => {
    setProcesses(EXAMPLE_PROCESSES)
    setNextId(EXAMPLE_PROCESSES.length + 1)
    setError('')
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') addProcess()
  }

  return (
    <div className="app-shell">
      {/* ── NAVBAR ── */}
      <header className="navbar glass-card">
        <div className="brand">
          <span className="brand-icon">⚙</span> OS-SimX
        </div>
        <nav>
          <a href="#home" className="nav-link active">Home</a>
          <a href="#simulator" className="nav-link">Simulator</a>
          <a href="#algorithms" className="nav-link">Algorithms</a>
          <a href="#analytics" className="nav-link">Analytics</a>
        </nav>
      </header>

      <main>
        {/* ── HERO ── */}
        <section id="home" className="hero glass-card">
          <span className="hero-badge">Interactive Simulator</span>
          <h1 className="hero-title">
            OS-Sim<span className="accent">X</span>
          </h1>
          <h2 className="hero-subtitle">
            Interactive Operating System Process Scheduling &amp; Visualization Platform
          </h2>
          <p className="hero-desc">
            Simulate. Visualize. Analyze. Understand CPU Scheduling.
          </p>
          <div className="hero-actions">
            <button type="button" className="btn-primary">
              ▶ Start Simulation
            </button>
            <button type="button" className="btn-secondary">
              ⚡ Explore Algorithms
            </button>
          </div>
        </section>

        {/* ── CPU VISUALIZATION ── */}
        <section id="simulator" className="cpu-section">
          <h2 className="section-title">CPU Visualization</h2>
          <div className="cpu-vis-wrapper">
            <div className="cpu-block glass-card">
              <div className="cpu-label">CPU ⚡</div>
              <div className="cpu-process running-pulse">P1 <span className="status-badge">RUNNING</span></div>
            </div>

            <div className="connector">
              <span className="connector-line"></span>
              <span className="connector-arrow">▼</span>
            </div>

            <div className="queue-block glass-card">
              <div className="queue-label">READY QUEUE</div>
              <div className="queue-items">
                <span className="q-item">P2</span>
                <span className="q-arrow">→</span>
                <span className="q-item">P3</span>
                <span className="q-arrow">→</span>
                <span className="q-item">P4</span>
                <span className="q-arrow">→</span>
                <span className="q-item">P1</span>
              </div>
            </div>
          </div>
        </section>

        {/* ── PROCESS MANAGER ── */}
        <section className="pm-section">
          <h2 className="section-title">Process Manager</h2>

          <div className="pm-layout">
            {/* Input Form */}
            <div className="pm-form glass-card">
              <h3 className="pm-form-title">Add Process</h3>
              <p className="pm-form-hint">
                Process ID is auto-assigned as P{nextId}
              </p>

              <div className="pm-fields">
                <div className="pm-field">
                  <label htmlFor="at">Arrival Time</label>
                  <input
                    id="at"
                    type="number"
                    min="0"
                    placeholder="0"
                    value={arrivalTime}
                    onChange={(e) => setArrivalTime(e.target.value)}
                    onKeyDown={handleKeyDown}
                  />
                </div>
                <div className="pm-field">
                  <label htmlFor="bt">Burst Time</label>
                  <input
                    id="bt"
                    type="number"
                    min="1"
                    placeholder="1"
                    value={burstTime}
                    onChange={(e) => setBurstTime(e.target.value)}
                    onKeyDown={handleKeyDown}
                  />
                </div>
                <div className="pm-field">
                  <label htmlFor="pr">Priority</label>
                  <input
                    id="pr"
                    type="number"
                    min="0"
                    placeholder="0"
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    onKeyDown={handleKeyDown}
                  />
                </div>
              </div>

              {error && <div className="pm-error">{error}</div>}

              <div className="pm-btn-row">
                <button type="button" className="btn-primary" onClick={addProcess}>
                  + Add P{nextId}
                </button>
                <button type="button" className="btn-secondary" onClick={loadExample}>
                  📋 Load Example
                </button>
              </div>
            </div>

            {/* Process Table */}
            <div className="pm-table-wrap glass-card">
              <div className="pm-table-header">
                <h3 className="pm-form-title">
                  Processes
                  {processes.length > 0 && (
                    <span className="pm-count">{processes.length}</span>
                  )}
                </h3>
                {processes.length > 0 && (
                  <button type="button" className="btn-danger-sm" onClick={clearAll}>
                    ✕ Clear All
                  </button>
                )}
              </div>

              {processes.length === 0 ? (
                <div className="pm-empty">
                  <span className="pm-empty-icon">📭</span>
                  <p>No processes yet.</p>
                  <p className="pm-empty-hint">Add a process or load the example dataset.</p>
                </div>
              ) : (
                <div className="pm-table-scroll">
                  <table className="pm-table">
                    <thead>
                      <tr>
                        <th>PID</th>
                        <th>Arrival</th>
                        <th>Burst</th>
                        <th>Priority</th>
                        <th>Status</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {processes.map((p) => (
                        <tr key={p.pid}>
                          <td className="pid-cell">{p.pid}</td>
                          <td>{p.arrivalTime}</td>
                          <td>{p.burstTime}</td>
                          <td>{p.priority}</td>
                          <td>
                            <span className={`proc-status-badge status-${p.status.toLowerCase()}`}>
                              {p.status}
                            </span>
                          </td>
                          <td>
                            <button
                              type="button"
                              className="btn-delete"
                              onClick={() => deleteProcess(p.pid)}
                              title={`Delete ${p.pid}`}
                            >
                              ✕
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ── ALGORITHM CARDS ── */}
        <section id="algorithms" className="algo-section">
          <h2 className="section-title">Scheduling Algorithms</h2>
          <div className="algorithms-grid">
            {algorithms.map((algo, i) => (
              <article
                key={algo.name}
                className="glass-card algo-card"
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <div className="algo-icon">{algo.name.charAt(0)}</div>
                <h3>{algo.name}</h3>
                <p>{algo.desc}</p>
              </article>
            ))}
          </div>
        </section>

        {/* ── PROJECT STATUS ── */}
        <section id="analytics" className="status-section glass-card">
          <div className="status-inner">
            <div className="status-icon">🚀</div>
            <div>
              <h2 className="status-title">Scheduling Engine</h2>
              <p className="status-label">Coming Next</p>
            </div>
          </div>
        </section>
      </main>

      {/* ── FOOTER ── */}
      <footer className="footer">
        <p>OS-SimX &copy; 2026 — Built for learning OS concepts</p>
      </footer>
    </div>
  )
}

export default App
