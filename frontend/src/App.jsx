const algorithms = [
  { name: 'FCFS', desc: 'First Come, First Served — processes execute in arrival order.' },
  { name: 'SJF', desc: 'Shortest Job First — picks the process with the smallest burst time.' },
  { name: 'SRTF', desc: 'Shortest Remaining Time First — preemptive version of SJF.' },
  { name: 'Priority', desc: 'Priority Scheduling — highest-priority process runs first.' },
  { name: 'Round Robin', desc: 'Round Robin — each process gets a fixed time quantum in rotation.' },
]

function App() {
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
