# 🖥️ OS-SimX

## Interactive Operating System Process Scheduling & Visualization Platform

OS-SimX is an educational web application designed to help students, instructors, and developers explore, simulate, and visualize CPU process scheduling algorithms in real time. Rather than relying solely on static formulas and manual calculations, OS-SimX provides a dynamic, interactive environment where process state transitions, queue behaviors, Gantt charts, and performance metrics are updated live as time progresses.

[![React](https://img.shields.io/badge/Frontend-React%2018-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Build%20Tool-Vite-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![JavaScript](https://img.shields.io/badge/Language-JavaScript%20ES6+-F7DF1E?style=flat-square&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Python](https://img.shields.io/badge/Backend-Python%203-3776AB?style=flat-square&logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/Framework-FastAPI-009688?style=flat-square&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)](LICENSE)

---

## 🚀 Live Demo

The application is deployed and accessible online:

👉 **[🌐 Open Live OS-SimX Platform](https://os-simx.onrender.com/)**

> **Note**: The entire application (FastAPI backend + production-built React frontend) is deployed on Render as a unified single-service web application.

---

## 📌 Project Overview

Process scheduling is a foundational concept in Operating Systems, determining how the CPU allocates execution time among competing processes. Learning scheduling through textbook diagrams can make it difficult to visualize dynamic events such as preemptions, queue arrivals, and time quantum expirations.

**OS-SimX solves this problem by providing an interactive visual laboratory where users can:**
- Create, configure, and manage custom process datasets.
- Experiment with both non-preemptive and preemptive scheduling algorithms.
- Watch step-by-step CPU execution and live process state transitions (`NEW`, `READY`, `RUNNING`, `COMPLETED`).
- Observe real-time Ready Queue changes and context switches.
- Inspect dynamic Gantt charts and comprehensive performance analytics.
- Run multi-algorithm comparison benchmarks on the exact same dataset.

---

## 🎯 Objectives

- **Demystify CPU Scheduling**: Provide clear, visual representations of how algorithms make scheduling decisions.
- **Visualize Process Lifecycles**: Track processes as they move through New, Ready, Running, and Completed states.
- **Step-by-Step Simulation**: Allow users to pause, step forward unit-by-unit, and adjust simulation speeds.
- **Quantitative Performance Analysis**: Calculate and display core scheduling metrics (Turnaround Time, Waiting Time, Response Time, CPU Utilization, Throughput, and Context Switches).
- **Comparative Benchmarking**: Benchmark multiple scheduling policies against identical process workloads to evaluate trade-offs.

---

## ⚙️ Key Features

### 1. Process Management
- **Add Process**: Custom Arrival Time ($AT \ge 0$), Burst Time ($BT \ge 1$), Priority ($Pr \ge 0$), and Queue assignment (`High` / `Low`).
- **Auto PID Generation**: Automatically indexes processes ($P_1, P_2, P_3, \dots$).
- **Process List Table**: Displays live process status tags, queue badges, and parameter values with individual deletion support.
- **Load Example**: Preloads a curated sample dataset with mixed arrival times, burst lengths, and priorities.
- **Clear All**: Resets the process workspace instantly.
- **Form Validation**: Protects against invalid inputs (e.g. negative numbers, empty burst times, non-integer values).

### 2. Scheduling Algorithms (7 Implemented Policies)
| Algorithm | Type | Description |
|---|---|---|
| **FCFS** (First Come, First Served) | Non-Preemptive | Processes are executed strictly in order of their arrival time. |
| **SJF** (Shortest Job First) | Non-Preemptive | Selects the arrived process with the smallest CPU burst time. |
| **SRTF** (Shortest Remaining Time First) | Preemptive | Preemptive version of SJF; preempts running job if an arriving process has a shorter remaining burst. |
| **Priority Scheduling** | Non-Preemptive | Executes arrived processes with the highest priority first (lower numerical value = higher priority). |
| **Round Robin (RR)** | Preemptive | Allocates a fixed Time Quantum ($TQ$) per process in cyclical FIFO rotation. |
| **MLQ** (Multilevel Queue) | Queue-Based | Two static queues: High Priority Queue runs Round Robin ($TQ$), Low Priority Queue runs FCFS. High priority strictly preempts low priority. |
| **MLFQ** (Multilevel Feedback Queue) | Dynamic Preemptive | Dynamic two-level feedback model: New jobs start in Q1 (RR with $TQ=2$). Jobs that exhaust their quantum are demoted to Q2 (FCFS). Q1 preempts Q2. |

### 3. Interactive CPU Simulation & Visualization
- **Simulation Controls**:
  - `▶ Start` / `⏸ Pause`: Toggle continuous real-time execution.
  - `⏭ Step`: Advance the simulation by exactly one time unit ($t \to t+1$) to inspect individual scheduling decisions.
  - `↻ Reset`: Reset simulation clock back to $t=0$.
  - **Simulation Speed Selector**: Switch between `Slow` (1500ms), `Normal` (800ms), and `Fast` (300ms) execution intervals.
- **Live CPU Block**: Visualizes the active CPU state (`RUNNING`, `IDLE`, `COMPLETED`, `STANDBY`), active PID, current clock time, and remaining burst duration.
- **Ready Queue Visualizer**: Dynamically renders processes in arrival sequence waiting for CPU allocation ($P_i \to P_j \to \dots$).
- **Process States Panel**: Groups and displays process chips across four distinct state columns:
  - `NEW`: Processes not yet arrived at current time $t$.
  - `READY`: Processes that have arrived and are waiting in the queue.
  - `RUNNING`: The single process currently executing on the CPU.
  - `COMPLETED`: Processes that have finished execution with recorded completion time ($CT$).

### 4. Visual Gantt Chart & Timeline
- **Dynamic Gantt Chart**: Automatically renders execution blocks with custom color gradients per process.
- **Active Segment Glowing**: Highlights the active execution block in synchronization with the simulation clock.
- **CPU Idle Blocks**: Visually demarcates idle periods when no processes have arrived.
- **Time Axis Scale**: Clear start and finish timestamp tick markers ($0, 1, 2, \dots, n$).
- **Execution Timeline Chips**: Summary list of sequential CPU time intervals ($P_i: \text{start} \to \text{end}$).

### 5. Scheduling Metrics & Process Table
- **Performance Summary Cards**:
  - **Average Waiting Time**: $\text{Avg } WT = \frac{1}{n} \sum (TAT - BT)$
  - **Average Turnaround Time**: $\text{Avg } TAT = \frac{1}{n} \sum (CT - AT)$
  - **Average Response Time**: $\text{Avg } RT = \frac{1}{n} \sum (\text{First Start} - AT)$
  - **CPU Utilization**: $\frac{\text{Busy CPU Time}}{\text{Total Simulation Time}} \times 100\%$
  - **Throughput**: $\frac{\text{Completed Processes}}{\text{Total Simulation Time}}$
  - **Context Switches**: Total process preemption and switch count.
- **Process-Level Metrics Table**: Per-process breakdown showing PID, Queue, Arrival Time, Burst Time, Start Time, Completion Time, Waiting Time, Turnaround Time, and Response Time.

### 6. Multi-Algorithm Comparison Suite
- **One-Click Benchmark**: Runs the current process dataset across FCFS, SJF, Priority, Round Robin, and SRTF simultaneously.
- **Side-by-Side Comparison Table**: Displays Average Waiting Time, Average Turnaround Time, and Total Context Switches for each algorithm.
- **Animated Comparative Bars**: Visual bar chart comparing relative Average Waiting and Turnaround times across algorithms.

---

## 🧠 How OS-SimX Works

```text
1. INPUT PROCESSES ──► Define Arrival Time, Burst Time, Priority & Queue (or Load Example)
       │
2. SELECT ALGORITHM ─► Choose FCFS, SJF, SRTF, Priority, Round Robin, MLQ, or MLFQ
       │
3. RUN SIMULATOR ────► Simulation Engine computes timeline & event queue
       │
4. INTERACTIVE STEP ─► Control clock progression (Play, Pause, Step, Adjust Speed)
       │
5. LIVE VISUALS ─────► CPU Block, Ready Queue & Process State columns update at each tick
       │
6. GANTT & METRICS ──► Timeline renders visually; Turnaround, Waiting & Response times displayed
       │
7. BENCHMARK ────────► Click "Compare Algorithms" to evaluate trade-offs on the same dataset
```

---

## 🖼️ Application Interface

1. **Header & Navigation**: Sticky navbar with brand logo, quick section jump links, and clean light-theme styling.
2. **Hero Dashboard**: Overview introducing core capabilities with key system stat indicators.
3. **Interactive Simulation Studio**: Central simulation canvas featuring the CPU block, clock timer, playback buttons, Ready Queue, and Process State columns.
4. **Process Manager**: Split card featuring the process creation form (with Time Quantum and MLQ/MLFQ controls) and the live Processes table.
5. **Algorithm Comparison Section**: Multi-algorithm benchmarking table and comparative bar charts.
6. **Results & Gantt Dashboard**: 6-card metrics overview, full process-level metrics table, execution timeline chips, and the scrollable Gantt chart.
7. **Algorithm Reference Cards**: Quick educational descriptions of all 7 scheduling policies.

---

## 🛠️ Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| **Frontend Framework** | React 18 | Declarative component UI and reactive state management |
| **Build Tool** | Vite | Ultra-fast build pipeline, module bundling, and local dev server |
| **Language (Frontend)** | JavaScript (ES6+) | Application logic, scheduling algorithms, and simulation engine |
| **Styling** | Vanilla CSS3 | Custom light-theme design system, CSS Grid/Flexbox layouts, animations |
| **Backend Framework** | FastAPI | High-performance Python web framework for REST API and asset serving |
| **Language (Backend)** | Python 3 | Backend server runtime |
| **ASGI Server** | Uvicorn | Production ASGI server implementation |
| **Deployment** | Render | Cloud hosting as a single unified web service |

---

## 🏗️ Project Architecture

```text
┌────────────────────────────────────────────────────────┐
│                   Web Browser                          │
│                                                        │
│   ┌────────────────────────────────────────────────┐   │
│   │           React 18 Single Page App             │   │
│   │                                                │   │
│   │  • Process Manager    • Scheduling Engine      │   │
│   │  • CPU Visualizer     • Simulation Clock       │   │
│   │  • Ready Queue        • Gantt Chart            │   │
│   │  • Process States     • Comparison Benchmark   │   │
│   └───────────────────────┬────────────────────────┘   │
└───────────────────────────┼────────────────────────────┘
                            │ HTTP Requests
                            ▼
┌────────────────────────────────────────────────────────┐
│                FastAPI Backend (Python)                │
│                                                        │
│   • GET /api/health           ──► Health Check JSON    │
│   • GET /assets/*             ──► Static JS / CSS / UI │
│   • GET /{full_path:path}     ──► SPA index.html Catch │
└────────────────────────────────────────────────────────┘
```

---

## 📁 Project Structure

```text
OS-SimX-Interactive-OS-Process-Scheduling-Visualizer/
├── backend/
│   ├── main.py                 # FastAPI app, API endpoints & SPA static file serving
│   └── requirements.txt        # Python dependencies (fastapi, uvicorn)
├── frontend/
│   ├── src/
│   │   ├── App.jsx             # Main React application, schedulers & visualizer components
│   │   ├── index.css           # Design tokens, responsive grid & light-theme CSS styles
│   │   └── main.jsx            # React root mount entry point
│   ├── index.html              # Frontend HTML entry point
│   ├── package.json            # Node.js dependencies and Vite build scripts
│   └── vite.config.js          # Vite configuration with React plugin
├── .gitignore                  # Git ignore rules for node_modules, dist, __pycache__, etc.
└── README.md                   # Project documentation
```

---

## 🔌 Backend API

The FastAPI backend provides health verification and serves the bundled React frontend:

### Health Check Endpoint
```http
GET /api/health
```

**Response (`200 OK`)**:
```json
{
  "status": "ok",
  "project": "OS-SimX"
}
```

### Single-Page Application (SPA) Serving
- `GET /`: Serves `frontend/dist/index.html`.
- `GET /assets/*`: Serves compiled CSS and JS assets from `frontend/dist/assets/`.
- `GET /{full_path:path}`: Serves `index.html` for client-side navigation routes (e.g. `/simulator`, `/algorithms`, `/comparison`), while returning a `404` JSON error for invalid `/api/*` requests.

---

## 💻 Local Installation & Setup

### Prerequisites
- **Node.js** (v18 or higher) & **npm**
- **Python** (v3.10 or higher) & **pip**
- **Git**

---

### Step 1: Clone the Repository
```bash
git clone https://github.com/khilarionkar05/OS-SimX-Interactive-OS-Process-Scheduling-Visualizer.git
cd OS-SimX-Interactive-OS-Process-Scheduling-Visualizer
```

---

### Step 2: Backend Setup
```bash
# Navigate to the backend directory
cd backend

# Create a virtual environment (optional but recommended)
python -m venv venv

# Activate virtual environment:
# On Windows:
venv\Scripts\activate
# On macOS / Linux:
# source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Start the FastAPI server
uvicorn main:app --reload --port 8000
```
Backend API will be accessible at `http://127.0.0.1:8000` (Docs at `http://127.0.0.1:8000/docs`).

---

### Step 3: Frontend Setup (Separate Terminal)
```bash
# Navigate to the frontend directory
cd frontend

# Install npm dependencies
npm install

# Start the Vite development server
npm run dev
```
Frontend development server will open at `http://localhost:5173`.

---

### Step 4: Production Build & Single-Service Testing
To test the single-service setup locally (how Render runs the app):
```bash
# Build frontend bundle
cd frontend
npm run build

# Start FastAPI from project root
cd ..
uvicorn backend.main:app --host 0.0.0.0 --port 8000
```
Open `http://localhost:8000` to access the full application served directly through FastAPI.

---

## 💡 Usage Workflow Guide

1. **Add Processes**:
   - Enter Arrival Time, Burst Time, Priority, and Queue assignment in the **Add Process** form, then click **+ Add Process** (or simply click **📋 Load Example**).
2. **Choose an Algorithm**:
   - Select an algorithm from the dropdown (e.g. *Round Robin*).
   - If *Round Robin* or *MLQ* is selected, set the desired **Time Quantum** (default is $2$).
3. **Run Simulation**:
   - Click **▶ Run [Algorithm]** to calculate the schedule.
4. **Step Through Simulation**:
   - Use **▶ Start**, **⏸ Pause**, or **⏭ Step** to observe the simulation step-by-step.
   - Watch the **CPU Visualizer**, **Ready Queue**, and **Process States** update as the clock advances.
5. **Inspect Performance Metrics**:
   - Review Average Waiting Time, Turnaround Time, Response Time, CPU Utilization, and Context Switches in the metrics dashboard.
   - Examine individual process start, finish, and wait times in the table.
6. **Compare Scheduling Policies**:
   - Click **⚖ Compare Algorithms** to benchmark all algorithms on the same process dataset.

---

## 🔮 Future Scope

- **Advanced Real-Time Schedulers**: Implementation of Earliest Deadline First (EDF) and Rate Monotonic Scheduling (RMS).
- **Starvation & Aging Visualizer**: Visual simulation of priority aging to demonstrate starvation prevention.
- **Memory Management Integration**: Visualization of Paging, Virtual Memory, and Page Replacement Algorithms (FIFO, LRU, Optimal).
- **Disk Scheduling Module**: Interactive visualization for FCFS, SSTF, SCAN, C-SCAN, LOOK, and C-LOOK disk arm scheduling.
- **Data Export**: Export Gantt charts and performance reports as downloadable PDF / CSV files.

---

## 🎓 Academic / Project Information

- **Project Title**: OS-SimX — Interactive Operating System Process Scheduling & Visualization Platform
- **Course / Domain**: Operating Systems / Computer Science & Engineering
- **Project Type**: Academic Mini-Project
- **Platform**: Full-Stack Web Application

---

<div align="center">

**OS-SimX** — *Simulate. Visualize. Analyze. Understand.*

Created for learning Operating System concepts.

</div>