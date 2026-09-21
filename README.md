<div align="center">

# ⚡ OS-SimX

### Interactive Operating System Process Scheduling & Visualization Platform

**See how the CPU thinks. Watch processes compete. Visualize every scheduling decision.**

<br>

[![React](https://img.shields.io/badge/Frontend-React-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Build-Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![Python](https://img.shields.io/badge/Python-3.x-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)
[![OS](https://img.shields.io/badge/Domain-Operating%20Systems-111827?style=for-the-badge)](#)

<br>

### 🎓 Operating Systems Mini Project

</div>

---

## 🧠 What is OS-SimX?

Imagine you are the **CPU**.

You have multiple processes waiting for your attention.

```text
             ┌──────────────┐
             │    CPU       │
             │      ⚡      │
             └──────┬───────┘
                    │
             Who runs next?
                    │
        ┌───────────┼───────────┐
        ↓           ↓           ↓
      P1 🟡       P2 🔵       P3 🟢
      AT: 0       AT: 1       AT: 2
      BT: 7       BT: 4       BT: 5
```

**OS-SimX** is a web-based CPU scheduling simulator that lets you actually **see the scheduling process happen**.

Instead of manually solving:

```text
Arrival Time
      +
Burst Time
      ↓
Confusing calculations
      ↓
Gantt Chart
```

OS-SimX turns it into:

```text
INPUT
  ↓
SCHEDULER
  ↓
READY QUEUE
  ↓
CPU
  ↓
EXECUTION
  ↓
GANTT CHART
  ↓
METRICS
```

---

# ⚡ The Core Idea

> **Don't just calculate the schedule. Watch the schedule happen.**

OS-SimX focuses on the **decision-making process of CPU scheduling**.

You provide:

```text
P1 → Arrival: 0 | Burst: 7
P2 → Arrival: 1 | Burst: 4
P3 → Arrival: 2 | Burst: 5
P4 → Arrival: 3 | Burst: 2
```

Then choose:

```text
┌─────────────────────────┐
│   SELECT SCHEDULER      │
├─────────────────────────┤
│  ○ FCFS                 │
│  ○ SJF                  │
│  ○ SRTF                 │
│  ○ Priority             │
│  ● Round Robin          │
└─────────────────────────┘
```

And let OS-SimX do the scheduling.

---

# 🖥️ Simulation Concept

```text
                    OS-SimX ENGINE

                         ⚙️
                         │
                         ▼

              ┌─────────────────────┐
              │    READY QUEUE      │
              ├─────────────────────┤
              │ P2 → P3 → P4 → P1 │
              └──────────┬──────────┘
                         │
                         ▼
                 ┌───────────────┐
                 │      CPU      │
                 │      ⚡       │
                 │     P2        │
                 └───────┬───────┘
                         │
                         ▼
                    EXECUTION
                         │
                         ▼
                   GANTT CHART
```

The queue and CPU state change according to the selected scheduling algorithm.

---

# 🚦 Scheduling Algorithms

| Algorithm | Mode | What OS-SimX Demonstrates |
|---|---|---|
| 🟢 FCFS | Non-Preemptive | Arrival-order scheduling |
| 🔵 SJF | Non-Preemptive | Shortest available job |
| 🟣 SRTF | Preemptive | Shortest remaining execution |
| 🟠 Priority | Preemptive / Non-Preemptive | Priority-based selection |
| 🔴 Round Robin | Preemptive | Time-quantum scheduling |
| 🟡 MLQ | Queue-Based | Multiple scheduling queues |
| ⚡ MLFQ | Preemptive | Dynamic queue movement |

---

# 🎮 Scheduling Playground

OS-SimX is designed like a small **CPU laboratory**.

### You control:

```text
┌───────────────────────────────────────┐
│           SIMULATION CONTROL          │
├───────────────────────────────────────┤
│                                       │
│   ▶ START     ⏸ PAUSE     ⏩ STEP    │
│                                       │
│   ↻ RESET                 ⚡ SPEED    │
│                                       │
└───────────────────────────────────────┘
```

### Step Mode

Instead of watching everything at once:

```text
STEP 01
   ↓
P1 enters READY queue

STEP 02
   ↓
CPU selects P1

STEP 03
   ↓
P2 arrives

STEP 04
   ↓
Scheduler evaluates processes

STEP 05
   ↓
CPU changes process
```

This makes the scheduling decision visible.

---

# 📊 Gantt Chart

The final execution timeline is generated dynamically.

Example:

```text
TIME →

0        2        5        7        10
│   P1   │   P2   │   P3   │   P4   │
└────────┴────────┴────────┴────────┘
```

The chart is not hard-coded.

It is generated from the actual scheduling result.

---

# 📈 What Does OS-SimX Calculate?

Every simulation can produce:

```text
┌─────────────────────────────────┐
│        PROCESS METRICS          │
├─────────────────────────────────┤
│ Completion Time                 │
│ Turnaround Time                 │
│ Waiting Time                    │
│ Response Time                   │
│                                 │
│ Average Waiting Time            │
│ Average Turnaround Time         │
│ Average Response Time           │
│                                 │
│ CPU Utilization                 │
│ Throughput                      │
│ Context Switches                │
└─────────────────────────────────┘
```

### Core formulas

```text
Turnaround Time

TAT = CT - AT
```

```text
Waiting Time

WT = TAT - BT
```

```text
Response Time

RT = First CPU Start - AT
```

---

# 🔬 Under the Hood

OS-SimX follows a simple pipeline:

```text
                  USER
                   │
                   ▼
             PROCESS INPUT
                   │
                   ▼
            INPUT VALIDATION
                   │
                   ▼
          ┌──────────────────┐
          │    SCHEDULER     │
          └────────┬─────────┘
                   │
       ┌───────────┼───────────┐
       ▼           ▼           ▼
      FCFS        SJF          RR
       │           │           │
       └───────────┼───────────┘
                   ▼
            EXECUTION EVENTS
                   │
                   ▼
              GANTT DATA
                   │
                   ▼
              METRICS ENGINE
                   │
                   ▼
             JSON RESPONSE
                   │
                   ▼
            REACT VISUALIZER
```

---

# 🧩 Minimal Architecture

OS-SimX intentionally avoids unnecessary complexity.

```text
OS-SimX/
│
├── backend/
│   ├── main.py
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   │
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

### Why so small?

Because this is a **mini-project**.

The goal is:

```text
Less files
    ↓
Less complexity
    ↓
Easier debugging
    ↓
Easier viva explanation
    ↓
Faster development
```

---

# 🛠️ Tech Stack

```text
┌─────────────────────────────────────┐
│              OS-SimX                │
├─────────────────────────────────────┤
│                                     │
│  Frontend                           │
│  React + Vite + CSS                 │
│                                     │
│  Backend                            │
│  Python + FastAPI                   │
│                                     │
│  Communication                      │
│  REST API + JSON                    │
│                                     │
│  Testing                            │
│  Pytest                             │
│                                     │
└─────────────────────────────────────┘
```

---

# 🔌 API

### Health Check

```http
GET /api/health
```

Response:

```json
{
  "status": "ok"
}
```

### Simulation

```http
POST /api/scheduling/simulate
```

Example:

```json
{
  "algorithm": "ROUND_ROBIN",
  "time_quantum": 2,
  "processes": [
    {
      "pid": "P1",
      "arrival_time": 0,
      "burst_time": 7,
      "priority": 2
    },
    {
      "pid": "P2",
      "arrival_time": 1,
      "burst_time": 4,
      "priority": 1
    }
  ]
}
```

---

# 🚀 Quick Start

## 1. Clone

```bash
git clone https://github.com/YOUR-USERNAME/OS-SimX.git
cd OS-SimX
```

---

## 2. Start Backend

```bash
cd backend
```

Create virtual environment:

```bash
python -m venv venv
```

### Windows

```bash
venv\Scripts\activate
```

### Linux / macOS

```bash
source venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Run:

```bash
uvicorn main:app --reload
```

Backend:

```text
http://127.0.0.1:8000
```

Swagger:

```text
http://127.0.0.1:8000/docs
```

---

## 3. Start Frontend

Open another terminal:

```bash
cd frontend
```

Install:

```bash
npm install
```

Run:

```bash
npm run dev
```

Frontend:

```text
http://localhost:5173
```

---

# 🧪 Example Simulation

### Input

```text
┌─────┬────┬────┬──────────┐
│ PID │ AT │ BT │ Priority │
├─────┼────┼────┼──────────┤
│ P1  │ 0  │ 7  │    2     │
│ P2  │ 1  │ 4  │    1     │
│ P3  │ 2  │ 5  │    3     │
│ P4  │ 3  │ 2  │    2     │
└─────┴────┴────┴──────────┘
```

### Select

```text
Algorithm: Round Robin
Time Quantum: 2
```

### OS-SimX

```text
INPUT
  ↓
READY QUEUE
  ↓
CPU
  ↓
TIME QUANTUM
  ↓
PREEMPTION
  ↓
READY QUEUE
  ↓
CPU
  ↓
...
  ↓
PROCESS COMPLETION
```

### Output

```text
Gantt Chart
+
Process Metrics
+
CPU Statistics
+
Scheduling Timeline
```

---

# 📚 OS Concepts Covered

### Primary

```text
CPU Scheduling
Process Scheduling
Ready Queue
Process States
Context Switching
Preemption
Scheduling Metrics
```

### Additional

```text
Threads
Deadlocks
Banker's Algorithm
Process Synchronization
```

The additional topics are extensions. The core project remains **CPU Process Scheduling**.

---

# 🗺️ Development Roadmap

```text
                    OS-SimX
                       │
                       ▼
              ┌────────────────┐
              │ Project Setup  │
              └───────┬────────┘
                      ▼
              Process Manager
                      │
                      ▼
                    FCFS
                      │
                      ▼
                    SJF
                      │
                      ▼
                  Priority
                      │
                      ▼
                Round Robin
                      │
                      ▼
                    SRTF
                      │
                      ▼
               Visualization
                      │
                      ▼
               Comparison
                      │
                      ▼
                 MLQ / MLFQ
                      │
                      ▼
              Optional OS Labs
```

---

# 🎯 MVP

The first stable version focuses on:

```text
✓ Process Input
✓ Process Validation
✓ FCFS
✓ SJF
✓ Priority
✓ Round Robin
✓ Gantt Chart
✓ Waiting Time
✓ Turnaround Time
✓ Response Time
✓ Ready Queue
✓ CPU Visualization
✓ Start / Pause / Step / Reset
```

Advanced features will be added only after the core scheduler is stable.

---

# 🧠 Design Philosophy

OS-SimX follows three simple rules:

### 01 — Keep It Simple

```text
No unnecessary architecture.
No unnecessary dependencies.
No unnecessary files.
```

### 02 — Show The Process

```text
Don't just show the answer.

Show:

WHY?
↓
WHICH PROCESS?
↓
WHY NOW?
↓
WHAT HAPPENS NEXT?
```

### 03 — Make OS Visual

```text
Theory
  ↓
Simulation
  ↓
Visualization
  ↓
Understanding
```

---

# 🏆 Project Goal

The goal of OS-SimX is not to create another static Gantt-chart calculator.

The goal is to create a small **interactive CPU scheduling laboratory** where students can experiment with processes and directly observe how different scheduling policies change the execution timeline and calculated metrics.

```text
             ┌───────────────────┐
             │      PROCESS      │
             │        P1         │
             └─────────┬─────────┘
                       │
                       ▼
             ┌───────────────────┐
             │   READY QUEUE     │
             └─────────┬─────────┘
                       │
                       ▼
             ┌───────────────────┐
             │       CPU ⚡       │
             └─────────┬─────────┘
                       │
                       ▼
             ┌───────────────────┐
             │     GANTT 📊      │
             └─────────┬─────────┘
                       │
                       ▼
             ┌───────────────────┐
             │    ANALYTICS 📈   │
             └───────────────────┘
```

---

# 👨‍💻 Academic Project

**Project:** OS-SimX  
**Type:** Operating Systems Mini Project  
**Domain:** Computer Science / Operating Systems  
**Primary Topic:** CPU Process Scheduling  
**Platform:** Web Application

---

<div align="center">

## ⚡ OS-SimX

### Simulate. Visualize. Analyze. Understand.

**CPU Scheduling, but actually visible.**

</div>