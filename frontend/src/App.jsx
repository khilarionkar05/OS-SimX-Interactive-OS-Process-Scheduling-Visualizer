const algorithms = ['FCFS', 'SJF', 'SRTF', 'Priority', 'Round Robin']

function App() {
  return (
    <div className="app-shell">
      <header className="navbar card">
        <div className="brand">OS-SimX</div>
        <nav>
          <a href="#">Home</a>
          <a href="#">Simulator</a>
          <a href="#">Algorithms</a>
          <a href="#">Analytics</a>
        </nav>
      </header>

      <main>
        <section className="hero card">
          <h1>OS-SimX</h1>
          <h2>Interactive Operating System Process Scheduling &amp; Visualization Platform</h2>
          <p>Simulate. Visualize. Analyze. Understand CPU Scheduling.</p>
          <div className="hero-actions">
            <button type="button">Start Simulation</button>
            <button type="button" className="secondary">Explore Algorithms</button>
          </div>
        </section>

        <section className="preview card">
          <div className="cpu-box">
            <span>CPU ⚡</span>
            <strong>P1 RUNNING</strong>
          </div>
          <div className="arrow">↓</div>
          <div className="queue-box">
            <span>READY QUEUE</span>
            <strong>P2 → P3 → P4 → P1</strong>
          </div>
        </section>

        <section className="algorithms-grid">
          {algorithms.map((name) => (
            <article key={name} className="card algo-card">
              <h3>{name}</h3>
              <p>Visual-only preview for {name} scheduling.</p>
            </article>
          ))}
        </section>
      </main>
    </div>
  )
}

export default App
