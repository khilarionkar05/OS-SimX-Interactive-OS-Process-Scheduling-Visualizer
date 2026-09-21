import { useState, useEffect } from 'react'

const algorithms = [
  { name: 'FCFS', desc: 'First Come, First Served — processes execute in arrival order.' },
  { name: 'SJF', desc: 'Shortest Job First — picks the process with the smallest burst time.' },
  { name: 'SRTF', desc: 'Shortest Remaining Time First — preemptive version of SJF.' },
  { name: 'Priority', desc: 'Priority Scheduling — highest-priority process runs first.' },
  { name: 'Round Robin', desc: 'Round Robin — each process gets a fixed time quantum in rotation.' },
  { name: 'MLQ', desc: 'Multilevel Queue — High Priority queue (Round Robin) and Low Priority queue (FCFS).' },
  { name: 'MLFQ', desc: 'Multilevel Feedback Queue — 2 levels (Q1: RR with TQ=2, demoted to Q2: FCFS on quantum expiry).' },
]

const createProcess = ({ pid, arrivalTime, burstTime, priority, queue = 'High' }) => ({
  pid,
  arrivalTime,
  burstTime,
  priority,
  queue: queue || 'High',
  remainingTime: burstTime,
  startTime: null,
  completionTime: null,
  waitingTime: null,
  turnaroundTime: null,
  responseTime: null,
  status: 'NEW',
})

const EXAMPLE_PROCESSES = [
  createProcess({ pid: 'P1', arrivalTime: 0, burstTime: 7, priority: 2, queue: 'High' }),
  createProcess({ pid: 'P2', arrivalTime: 1, burstTime: 4, priority: 1, queue: 'High' }),
  createProcess({ pid: 'P3', arrivalTime: 2, burstTime: 5, priority: 3, queue: 'Low' }),
  createProcess({ pid: 'P4', arrivalTime: 3, burstTime: 2, priority: 2, queue: 'Low' }),
]

/* ── Pure FCFS Scheduling Algorithm ── */
function calculateFCFS(procList) {
  if (!procList || procList.length === 0) return null

  // 1. Create shallow copies with original index to preserve input order for ties
  const indexed = procList.map((p, index) => ({ ...p, _origIndex: index }))

  // 2. Stable sort by Arrival Time ascending
  indexed.sort((a, b) => {
    if (a.arrivalTime !== b.arrivalTime) {
      return a.arrivalTime - b.arrivalTime
    }
    return a._origIndex - b._origIndex
  })

  let currentTime = 0
  const timeline = []
  const completedProcesses = []

  for (const p of indexed) {
    // Check if CPU is idle before process arrival
    if (currentTime < p.arrivalTime) {
      timeline.push({
        pid: 'IDLE',
        start: currentTime,
        end: p.arrivalTime,
        isIdle: true,
      })
      currentTime = p.arrivalTime
    }

    const startTime = currentTime
    const completionTime = startTime + p.burstTime
    const turnaroundTime = completionTime - p.arrivalTime
    const waitingTime = turnaroundTime - p.burstTime
    const responseTime = startTime - p.arrivalTime

    timeline.push({
      pid: p.pid,
      start: startTime,
      end: completionTime,
      isIdle: false,
    })

    currentTime = completionTime

    completedProcesses.push({
      ...p,
      startTime,
      completionTime,
      turnaroundTime,
      waitingTime,
      responseTime,
      remainingTime: 0,
      status: 'COMPLETED',
    })
  }

  // Restore original ordering for the table
  completedProcesses.sort((a, b) => a._origIndex - b._origIndex)
  completedProcesses.forEach((p) => delete p._origIndex)

  const n = completedProcesses.length
  const totalWT = completedProcesses.reduce((acc, p) => acc + p.waitingTime, 0)
  const totalTAT = completedProcesses.reduce((acc, p) => acc + p.turnaroundTime, 0)
  const totalRT = completedProcesses.reduce((acc, p) => acc + p.responseTime, 0)

  return {
    processes: completedProcesses,
    timeline,
    metrics: {
      avgWaitingTime: (totalWT / n).toFixed(2),
      avgTurnaroundTime: (totalTAT / n).toFixed(2),
      avgResponseTime: (totalRT / n).toFixed(2),
    },
  }
}

/* ── Non-Preemptive SJF (Shortest Job First) Scheduling Algorithm ── */
function calculateSJF(procList) {
  if (!procList || procList.length === 0) return null

  // 1. Create shallow copies with original index to break ties preserving input order
  let remaining = procList.map((p, index) => ({ ...p, _origIndex: index }))
  let currentTime = 0
  const timeline = []
  const completedProcesses = []

  while (remaining.length > 0) {
    // Find all processes that have arrived by currentTime
    const available = remaining.filter((p) => p.arrivalTime <= currentTime)

    if (available.length === 0) {
      // CPU is idle until next process arrives
      const nextArrival = Math.min(...remaining.map((p) => p.arrivalTime))
      timeline.push({
        pid: 'IDLE',
        start: currentTime,
        end: nextArrival,
        isIdle: true,
      })
      currentTime = nextArrival
      continue
    }

    // Sort available by: 1) burstTime asc, 2) arrivalTime asc, 3) _origIndex asc
    available.sort((a, b) => {
      if (a.burstTime !== b.burstTime) {
        return a.burstTime - b.burstTime
      }
      if (a.arrivalTime !== b.arrivalTime) {
        return a.arrivalTime - b.arrivalTime
      }
      return a._origIndex - b._origIndex
    })

    const selected = available[0]
    const startTime = currentTime
    const completionTime = startTime + selected.burstTime
    const turnaroundTime = completionTime - selected.arrivalTime
    const waitingTime = turnaroundTime - selected.burstTime
    const responseTime = startTime - selected.arrivalTime

    timeline.push({
      pid: selected.pid,
      start: startTime,
      end: completionTime,
      isIdle: false,
    })

    currentTime = completionTime

    completedProcesses.push({
      ...selected,
      startTime,
      completionTime,
      turnaroundTime,
      waitingTime,
      responseTime,
      remainingTime: 0,
      status: 'COMPLETED',
    })

    // Remove selected process from remaining pool
    remaining = remaining.filter((p) => p.pid !== selected.pid)
  }

  // Restore original ordering for the table
  completedProcesses.sort((a, b) => a._origIndex - b._origIndex)
  completedProcesses.forEach((p) => delete p._origIndex)

  const n = completedProcesses.length
  const totalWT = completedProcesses.reduce((acc, p) => acc + p.waitingTime, 0)
  const totalTAT = completedProcesses.reduce((acc, p) => acc + p.turnaroundTime, 0)
  const totalRT = completedProcesses.reduce((acc, p) => acc + p.responseTime, 0)

  return {
    processes: completedProcesses,
    timeline,
    metrics: {
      avgWaitingTime: (totalWT / n).toFixed(2),
      avgTurnaroundTime: (totalTAT / n).toFixed(2),
      avgResponseTime: (totalRT / n).toFixed(2),
    },
  }
}

/* ── Non-Preemptive Priority Scheduling Algorithm (Lower value = Higher Priority) ── */
function calculatePriority(procList) {
  if (!procList || procList.length === 0) return null

  // 1. Create shallow copies with original index to break ties preserving input order
  let remaining = procList.map((p, index) => ({ ...p, _origIndex: index }))
  let currentTime = 0
  const timeline = []
  const completedProcesses = []

  while (remaining.length > 0) {
    // Find all processes that have arrived by currentTime
    const available = remaining.filter((p) => p.arrivalTime <= currentTime)

    if (available.length === 0) {
      // CPU is idle until next process arrives
      const nextArrival = Math.min(...remaining.map((p) => p.arrivalTime))
      timeline.push({
        pid: 'IDLE',
        start: currentTime,
        end: nextArrival,
        isIdle: true,
      })
      currentTime = nextArrival
      continue
    }

    // Sort available by: 1) priority asc (lower value = higher priority), 2) arrivalTime asc, 3) _origIndex asc
    available.sort((a, b) => {
      if (a.priority !== b.priority) {
        return a.priority - b.priority
      }
      if (a.arrivalTime !== b.arrivalTime) {
        return a.arrivalTime - b.arrivalTime
      }
      return a._origIndex - b._origIndex
    })

    const selected = available[0]
    const startTime = currentTime
    const completionTime = startTime + selected.burstTime
    const turnaroundTime = completionTime - selected.arrivalTime
    const waitingTime = turnaroundTime - selected.burstTime
    const responseTime = startTime - selected.arrivalTime

    timeline.push({
      pid: selected.pid,
      start: startTime,
      end: completionTime,
      isIdle: false,
    })

    currentTime = completionTime

    completedProcesses.push({
      ...selected,
      startTime,
      completionTime,
      turnaroundTime,
      waitingTime,
      responseTime,
      remainingTime: 0,
      status: 'COMPLETED',
    })

    // Remove selected process from remaining pool
    remaining = remaining.filter((p) => p.pid !== selected.pid)
  }

  // Restore original ordering for the table
  completedProcesses.sort((a, b) => a._origIndex - b._origIndex)
  completedProcesses.forEach((p) => delete p._origIndex)

  const n = completedProcesses.length
  const totalWT = completedProcesses.reduce((acc, p) => acc + p.waitingTime, 0)
  const totalTAT = completedProcesses.reduce((acc, p) => acc + p.turnaroundTime, 0)
  const totalRT = completedProcesses.reduce((acc, p) => acc + p.responseTime, 0)

  return {
    processes: completedProcesses,
    timeline,
    metrics: {
      avgWaitingTime: (totalWT / n).toFixed(2),
      avgTurnaroundTime: (totalTAT / n).toFixed(2),
      avgResponseTime: (totalRT / n).toFixed(2),
    },
  }
}

/* ── Preemptive Round Robin (RR) Scheduling Algorithm ── */
function calculateRoundRobin(procList, timeQuantum = 2) {
  if (!procList || procList.length === 0) return null
  const tq = Math.max(1, Number(timeQuantum) || 2)

  // 1. Prepare copy of processes with tracking fields
  const procs = procList.map((p, index) => ({
    ...p,
    _origIndex: index,
    remainingTime: p.burstTime,
    startTime: null,
    completionTime: null,
    turnaroundTime: null,
    waitingTime: null,
    responseTime: null,
    status: 'NEW',
  }))

  // Sort unarrived by arrivalTime, then _origIndex
  let unarrived = [...procs].sort((a, b) => {
    if (a.arrivalTime !== b.arrivalTime) return a.arrivalTime - b.arrivalTime
    return a._origIndex - b._origIndex
  })

  let readyQueue = []
  let currentTime = 0
  const timeline = []
  let completedCount = 0
  const totalProcesses = procs.length
  let lastPid = null
  let contextSwitches = 0
  let isFirstProcessAssigned = false

  // Initial enqueue of processes arriving at currentTime (0)
  while (unarrived.length > 0 && unarrived[0].arrivalTime <= currentTime) {
    const p = unarrived.shift()
    p.status = 'READY'
    readyQueue.push(p)
  }

  while (completedCount < totalProcesses) {
    if (readyQueue.length === 0) {
      if (unarrived.length > 0) {
        const nextArrival = unarrived[0].arrivalTime
        if (nextArrival > currentTime) {
          timeline.push({
            pid: 'IDLE',
            start: currentTime,
            end: nextArrival,
            isIdle: true,
          })
          currentTime = nextArrival
        }
        while (unarrived.length > 0 && unarrived[0].arrivalTime <= currentTime) {
          const p = unarrived.shift()
          p.status = 'READY'
          readyQueue.push(p)
        }
      } else {
        break
      }
    }

    if (readyQueue.length === 0) continue

    const currentProcess = readyQueue.shift()

    // Context switch tracking
    if (!isFirstProcessAssigned) {
      isFirstProcessAssigned = true
      lastPid = currentProcess.pid
    } else {
      if (lastPid !== currentProcess.pid) {
        contextSwitches++
        lastPid = currentProcess.pid
      }
    }

    // Set first response/start time
    if (currentProcess.startTime === null) {
      currentProcess.startTime = currentTime
      currentProcess.responseTime = currentTime - currentProcess.arrivalTime
    }

    const execTime = Math.min(tq, currentProcess.remainingTime)
    const segStart = currentTime
    const segEnd = currentTime + execTime

    timeline.push({
      pid: currentProcess.pid,
      start: segStart,
      end: segEnd,
      isIdle: false,
    })

    currentProcess.remainingTime -= execTime
    currentTime = segEnd

    // Newly arrived processes enter ready queue before the preempted process is re-queued
    while (unarrived.length > 0 && unarrived[0].arrivalTime <= currentTime) {
      const p = unarrived.shift()
      p.status = 'READY'
      readyQueue.push(p)
    }

    if (currentProcess.remainingTime > 0) {
      currentProcess.status = 'READY'
      readyQueue.push(currentProcess)
    } else {
      currentProcess.completionTime = currentTime
      currentProcess.turnaroundTime = currentProcess.completionTime - currentProcess.arrivalTime
      currentProcess.waitingTime = currentProcess.turnaroundTime - currentProcess.burstTime
      currentProcess.status = 'COMPLETED'
      completedCount++
    }
  }

  // Restore original ordering
  procs.sort((a, b) => a._origIndex - b._origIndex)
  procs.forEach((p) => delete p._origIndex)

  const n = procs.length
  const totalWT = procs.reduce((acc, p) => acc + p.waitingTime, 0)
  const totalTAT = procs.reduce((acc, p) => acc + p.turnaroundTime, 0)
  const totalRT = procs.reduce((acc, p) => acc + p.responseTime, 0)

  return {
    processes: procs,
    timeline,
    metrics: {
      avgWaitingTime: (totalWT / n).toFixed(2),
      avgTurnaroundTime: (totalTAT / n).toFixed(2),
      avgResponseTime: (totalRT / n).toFixed(2),
      contextSwitches,
    },
  }
}

/* ── Preemptive SRTF (Shortest Remaining Time First) Scheduling Algorithm ── */
function calculateSRTF(procList) {
  if (!procList || procList.length === 0) return null

  // 1. Prepare copy of processes with tracking fields
  const procs = procList.map((p, index) => ({
    ...p,
    _origIndex: index,
    remainingTime: p.burstTime,
    startTime: null,
    completionTime: null,
    turnaroundTime: null,
    waitingTime: null,
    responseTime: null,
    status: 'NEW',
  }))

  let currentTime = 0
  let completedCount = 0
  const totalProcesses = procs.length
  const rawTicks = []

  while (completedCount < totalProcesses) {
    // Find all arrived and uncompleted processes
    const available = procs.filter(
      (p) => p.arrivalTime <= currentTime && p.remainingTime > 0
    )

    if (available.length === 0) {
      // CPU is idle
      rawTicks.push({ pid: 'IDLE', isIdle: true })
      currentTime++
      continue
    }

    // Sort available by: 1) remainingTime asc, 2) arrivalTime asc, 3) _origIndex asc
    available.sort((a, b) => {
      if (a.remainingTime !== b.remainingTime) {
        return a.remainingTime - b.remainingTime
      }
      if (a.arrivalTime !== b.arrivalTime) {
        return a.arrivalTime - b.arrivalTime
      }
      return a._origIndex - b._origIndex
    })

    const current = available[0]

    // Set first response/start time
    if (current.startTime === null) {
      current.startTime = currentTime
      current.responseTime = currentTime - current.arrivalTime
    }

    rawTicks.push({ pid: current.pid, isIdle: false })
    current.remainingTime--
    currentTime++

    if (current.remainingTime === 0) {
      current.completionTime = currentTime
      current.turnaroundTime = current.completionTime - current.arrivalTime
      current.waitingTime = current.turnaroundTime - current.burstTime
      current.status = 'COMPLETED'
      completedCount++
    }
  }

  // Compress raw ticks into continuous segments and count context switches
  const timeline = []
  let contextSwitches = 0
  let isFirstProcessAssigned = false
  let lastProcessPid = null

  if (rawTicks.length > 0) {
    let currentSeg = {
      pid: rawTicks[0].pid,
      start: 0,
      end: 1,
      isIdle: rawTicks[0].isIdle,
    }

    if (!rawTicks[0].isIdle) {
      isFirstProcessAssigned = true
      lastProcessPid = rawTicks[0].pid
    }

    for (let i = 1; i < rawTicks.length; i++) {
      const tick = rawTicks[i]
      if (tick.pid === currentSeg.pid) {
        currentSeg.end++
      } else {
        timeline.push(currentSeg)

        // Context switch tracking
        if (!tick.isIdle) {
          if (!isFirstProcessAssigned) {
            isFirstProcessAssigned = true
            lastProcessPid = tick.pid
          } else if (lastProcessPid !== tick.pid) {
            contextSwitches++
            lastProcessPid = tick.pid
          }
        }

        currentSeg = {
          pid: tick.pid,
          start: i,
          end: i + 1,
          isIdle: tick.isIdle,
        }
      }
    }
    timeline.push(currentSeg)
  }

  // Restore original ordering
  procs.sort((a, b) => a._origIndex - b._origIndex)
  procs.forEach((p) => delete p._origIndex)

  const n = procs.length
  const totalWT = procs.reduce((acc, p) => acc + p.waitingTime, 0)
  const totalTAT = procs.reduce((acc, p) => acc + p.turnaroundTime, 0)
  const totalRT = procs.reduce((acc, p) => acc + p.responseTime, 0)

  return {
    processes: procs,
    timeline,
    metrics: {
      avgWaitingTime: (totalWT / n).toFixed(2),
      avgTurnaroundTime: (totalTAT / n).toFixed(2),
      avgResponseTime: (totalRT / n).toFixed(2),
      contextSwitches,
    },
  }
}

/* ── Multilevel Queue (MLQ) Scheduling Algorithm (High: RR, Low: FCFS) ── */
function calculateMLQ(procList, timeQuantum = 2) {
  if (!procList || procList.length === 0) return null
  const tq = Math.max(1, Number(timeQuantum) || 2)

  const procs = procList.map((p, index) => ({
    ...p,
    _origIndex: index,
    queue: p.queue || 'High',
    remainingTime: p.burstTime,
    currentQuantumUsed: 0,
    startTime: null,
    completionTime: null,
    turnaroundTime: null,
    waitingTime: null,
    responseTime: null,
    status: 'NEW',
  }))

  let currentTime = 0
  let completedCount = 0
  const totalProcesses = procs.length
  const rawTicks = []

  let unarrived = [...procs].sort((a, b) => {
    if (a.arrivalTime !== b.arrivalTime) return a.arrivalTime - b.arrivalTime
    return a._origIndex - b._origIndex
  })

  let q1 = [] // High priority -> Round Robin
  let q2 = [] // Low priority -> FCFS

  while (completedCount < totalProcesses) {
    // Check arrivals at currentTime
    while (unarrived.length > 0 && unarrived[0].arrivalTime <= currentTime) {
      const p = unarrived.shift()
      p.status = 'READY'
      if (p.queue === 'Low') {
        q2.push(p)
      } else {
        q1.push(p)
      }
    }

    if (q1.length === 0 && q2.length === 0) {
      if (unarrived.length > 0) {
        rawTicks.push({ pid: 'IDLE', isIdle: true })
        currentTime++
        continue
      } else {
        break
      }
    }

    if (q1.length > 0) {
      // High Priority Queue (Round Robin)
      const current = q1[0]
      if (current.startTime === null) {
        current.startTime = currentTime
        current.responseTime = currentTime - current.arrivalTime
      }

      rawTicks.push({ pid: current.pid, isIdle: false })
      current.remainingTime--
      current.currentQuantumUsed++
      currentTime++

      // Enqueue arrivals during this tick
      while (unarrived.length > 0 && unarrived[0].arrivalTime <= currentTime) {
        const p = unarrived.shift()
        p.status = 'READY'
        if (p.queue === 'Low') {
          q2.push(p)
        } else {
          q1.push(p)
        }
      }

      if (current.remainingTime === 0) {
        current.completionTime = currentTime
        current.turnaroundTime = current.completionTime - current.arrivalTime
        current.waitingTime = current.turnaroundTime - current.burstTime
        current.status = 'COMPLETED'
        completedCount++
        q1.shift()
      } else if (current.currentQuantumUsed === tq) {
        current.currentQuantumUsed = 0
        q1.shift()
        q1.push(current)
      }
    } else if (q2.length > 0) {
      // Low Priority Queue (FCFS)
      const current = q2[0]
      if (current.startTime === null) {
        current.startTime = currentTime
        current.responseTime = currentTime - current.arrivalTime
      }

      rawTicks.push({ pid: current.pid, isIdle: false })
      current.remainingTime--
      currentTime++

      // Enqueue arrivals during this tick
      while (unarrived.length > 0 && unarrived[0].arrivalTime <= currentTime) {
        const p = unarrived.shift()
        p.status = 'READY'
        if (p.queue === 'Low') {
          q2.push(p)
        } else {
          q1.push(p)
        }
      }

      if (current.remainingTime === 0) {
        current.completionTime = currentTime
        current.turnaroundTime = current.completionTime - current.arrivalTime
        current.waitingTime = current.turnaroundTime - current.burstTime
        current.status = 'COMPLETED'
        completedCount++
        q2.shift()
      }
    }
  }

  // Compress raw ticks into continuous segments and count context switches
  const timeline = []
  let contextSwitches = 0
  let isFirstProcessAssigned = false
  let lastProcessPid = null

  if (rawTicks.length > 0) {
    let currentSeg = {
      pid: rawTicks[0].pid,
      start: 0,
      end: 1,
      isIdle: rawTicks[0].isIdle,
    }

    if (!rawTicks[0].isIdle) {
      isFirstProcessAssigned = true
      lastProcessPid = rawTicks[0].pid
    }

    for (let i = 1; i < rawTicks.length; i++) {
      const tick = rawTicks[i]
      if (tick.pid === currentSeg.pid) {
        currentSeg.end++
      } else {
        timeline.push(currentSeg)

        if (!tick.isIdle) {
          if (!isFirstProcessAssigned) {
            isFirstProcessAssigned = true
            lastProcessPid = tick.pid
          } else if (lastProcessPid !== tick.pid) {
            contextSwitches++
            lastProcessPid = tick.pid
          }
        }

        currentSeg = {
          pid: tick.pid,
          start: i,
          end: i + 1,
          isIdle: tick.isIdle,
        }
      }
    }
    timeline.push(currentSeg)
  }

  procs.sort((a, b) => a._origIndex - b._origIndex)
  procs.forEach((p) => {
    delete p._origIndex
    delete p.currentQuantumUsed
  })

  const n = procs.length
  const totalWT = procs.reduce((acc, p) => acc + p.waitingTime, 0)
  const totalTAT = procs.reduce((acc, p) => acc + p.turnaroundTime, 0)
  const totalRT = procs.reduce((acc, p) => acc + p.responseTime, 0)

  return {
    processes: procs,
    timeline,
    metrics: {
      avgWaitingTime: (totalWT / n).toFixed(2),
      avgTurnaroundTime: (totalTAT / n).toFixed(2),
      avgResponseTime: (totalRT / n).toFixed(2),
      contextSwitches,
    },
  }
}

/* ── Multilevel Feedback Queue (MLFQ) Scheduling Algorithm ── */
function calculateMLFQ(procList) {
  if (!procList || procList.length === 0) return null
  const tq1 = 2 // Queue 1 RR quantum = 2

  const procs = procList.map((p, index) => ({
    ...p,
    _origIndex: index,
    remainingTime: p.burstTime,
    currentQuantumUsed: 0,
    startTime: null,
    completionTime: null,
    turnaroundTime: null,
    waitingTime: null,
    responseTime: null,
    status: 'NEW',
  }))

  let currentTime = 0
  let completedCount = 0
  const totalProcesses = procs.length
  const rawTicks = []

  let unarrived = [...procs].sort((a, b) => {
    if (a.arrivalTime !== b.arrivalTime) return a.arrivalTime - b.arrivalTime
    return a._origIndex - b._origIndex
  })

  let q1 = [] // Level 1: Round Robin (TQ=2)
  let q2 = [] // Level 2: FCFS

  while (completedCount < totalProcesses) {
    // All newly arriving processes enter Queue 1
    while (unarrived.length > 0 && unarrived[0].arrivalTime <= currentTime) {
      const p = unarrived.shift()
      p.status = 'READY'
      q1.push(p)
    }

    if (q1.length === 0 && q2.length === 0) {
      if (unarrived.length > 0) {
        rawTicks.push({ pid: 'IDLE', isIdle: true })
        currentTime++
        continue
      } else {
        break
      }
    }

    if (q1.length > 0) {
      // Queue 1 execution
      const current = q1[0]
      if (current.startTime === null) {
        current.startTime = currentTime
        current.responseTime = currentTime - current.arrivalTime
      }

      rawTicks.push({ pid: current.pid, isIdle: false })
      current.remainingTime--
      current.currentQuantumUsed++
      currentTime++

      // Check arrivals during this tick (enter Queue 1)
      while (unarrived.length > 0 && unarrived[0].arrivalTime <= currentTime) {
        const p = unarrived.shift()
        p.status = 'READY'
        q1.push(p)
      }

      if (current.remainingTime === 0) {
        current.completionTime = currentTime
        current.turnaroundTime = current.completionTime - current.arrivalTime
        current.waitingTime = current.turnaroundTime - current.burstTime
        current.status = 'COMPLETED'
        completedCount++
        q1.shift()
      } else if (current.currentQuantumUsed === tq1) {
        // Demote to Queue 2!
        current.currentQuantumUsed = 0
        q1.shift()
        q2.push(current)
      }
    } else if (q2.length > 0) {
      // Queue 2 execution (FCFS, but interrupted if a new process arrives in Q1)
      const current = q2[0]
      if (current.startTime === null) {
        current.startTime = currentTime
        current.responseTime = currentTime - current.arrivalTime
      }

      rawTicks.push({ pid: current.pid, isIdle: false })
      current.remainingTime--
      currentTime++

      // Check arrivals during this tick (they enter Q1 and will preempt Q2 on next tick!)
      while (unarrived.length > 0 && unarrived[0].arrivalTime <= currentTime) {
        const p = unarrived.shift()
        p.status = 'READY'
        q1.push(p)
      }

      if (current.remainingTime === 0) {
        current.completionTime = currentTime
        current.turnaroundTime = current.completionTime - current.arrivalTime
        current.waitingTime = current.turnaroundTime - current.burstTime
        current.status = 'COMPLETED'
        completedCount++
        q2.shift()
      }
    }
  }

  // Compress raw ticks into continuous segments and count context switches
  const timeline = []
  let contextSwitches = 0
  let isFirstProcessAssigned = false
  let lastProcessPid = null

  if (rawTicks.length > 0) {
    let currentSeg = {
      pid: rawTicks[0].pid,
      start: 0,
      end: 1,
      isIdle: rawTicks[0].isIdle,
    }

    if (!rawTicks[0].isIdle) {
      isFirstProcessAssigned = true
      lastProcessPid = rawTicks[0].pid
    }

    for (let i = 1; i < rawTicks.length; i++) {
      const tick = rawTicks[i]
      if (tick.pid === currentSeg.pid) {
        currentSeg.end++
      } else {
        timeline.push(currentSeg)

        if (!tick.isIdle) {
          if (!isFirstProcessAssigned) {
            isFirstProcessAssigned = true
            lastProcessPid = tick.pid
          } else if (lastProcessPid !== tick.pid) {
            contextSwitches++
            lastProcessPid = tick.pid
          }
        }

        currentSeg = {
          pid: tick.pid,
          start: i,
          end: i + 1,
          isIdle: tick.isIdle,
        }
      }
    }
    timeline.push(currentSeg)
  }

  procs.sort((a, b) => a._origIndex - b._origIndex)
  procs.forEach((p) => {
    delete p._origIndex
    delete p.currentQuantumUsed
  })

  const n = procs.length
  const totalWT = procs.reduce((acc, p) => acc + p.waitingTime, 0)
  const totalTAT = procs.reduce((acc, p) => acc + p.turnaroundTime, 0)
  const totalRT = procs.reduce((acc, p) => acc + p.responseTime, 0)

  return {
    processes: procs,
    timeline,
    metrics: {
      avgWaitingTime: (totalWT / n).toFixed(2),
      avgTurnaroundTime: (totalTAT / n).toFixed(2),
      avgResponseTime: (totalRT / n).toFixed(2),
      contextSwitches,
    },
  }
}

function App() {
  /* ── Process Manager State ── */
  const [processes, setProcesses] = useState([])
  const [nextId, setNextId] = useState(1)
  const [arrivalTime, setArrivalTime] = useState('')
  const [burstTime, setBurstTime] = useState('')
  const [priority, setPriority] = useState('')
  const [queue, setQueue] = useState('High')
  const [error, setError] = useState('')

  /* ── Scheduling State ── */
  const [selectedAlgorithm, setSelectedAlgorithm] = useState('FCFS')
  const [lastExecutedAlgo, setLastExecutedAlgo] = useState('')
  const [timeQuantum, setTimeQuantum] = useState(2)
  const [timeline, setTimeline] = useState([])
  const [metrics, setMetrics] = useState(null)

  /* ── Interactive Simulation State ── */
  const [simTime, setSimTime] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [speed, setSpeed] = useState('normal') // 'slow' | 'normal' | 'fast'

  /* ── Algorithm Comparison State ── */
  const [comparisonResults, setComparisonResults] = useState(null)

  const maxTime = timeline.length > 0 ? timeline[timeline.length - 1].end : 0

  /* ── Simulation Animation Timer Effect ── */
  useEffect(() => {
    if (!isPlaying || timeline.length === 0) return

    const speedIntervals = { slow: 1200, normal: 600, fast: 250 }
    const intervalMs = speedIntervals[speed] || 600

    const interval = setInterval(() => {
      setSimTime((prev) => {
        if (prev >= maxTime) {
          setIsPlaying(false)
          return prev
        }
        const nextTime = prev + 1
        if (nextTime >= maxTime) {
          setIsPlaying(false)
        }
        return nextTime
      })
    }, intervalMs)

    return () => clearInterval(interval)
  }, [isPlaying, timeline, speed, maxTime])

  /* ── Handlers ── */
  const addProcess = () => {
    const at = Number(arrivalTime)
    const bt = Number(burstTime)
    const pr = Number(priority)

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
      queue: queue,
    })
    setProcesses((prev) => [...prev, newProcess])
    setNextId((prev) => prev + 1)
    setTimeline([])
    setMetrics(null)
    setComparisonResults(null)
    setIsPlaying(false)
    setSimTime(0)

    // Reset form
    setArrivalTime('')
    setBurstTime('')
    setPriority('')
    setQueue('High')
  }

  const deleteProcess = (pid) => {
    setProcesses((prev) => prev.filter((p) => p.pid !== pid))
    setTimeline([])
    setMetrics(null)
    setComparisonResults(null)
    setIsPlaying(false)
    setSimTime(0)
  }

  const clearAll = () => {
    setProcesses([])
    setNextId(1)
    setError('')
    setTimeline([])
    setMetrics(null)
    setComparisonResults(null)
    setIsPlaying(false)
    setSimTime(0)
  }

  const loadExample = () => {
    setProcesses(EXAMPLE_PROCESSES)
    setNextId(EXAMPLE_PROCESSES.length + 1)
    setError('')
    setTimeline([])
    setMetrics(null)
    setComparisonResults(null)
    setIsPlaying(false)
    setSimTime(0)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') addProcess()
  }

  const handleCompareAlgorithms = () => {
    if (processes.length === 0) {
      setError('Add processes before comparing algorithms.')
      return
    }

    const tq = Math.max(1, Number(timeQuantum) || 2)

    const getContextSwitches = (tl) => {
      let cs = 0
      let lastPid = null
      for (const seg of tl) {
        if (!seg.isIdle) {
          if (lastPid !== null && lastPid !== seg.pid) {
            cs++
          }
          lastPid = seg.pid
        }
      }
      return cs
    }

    const getCpuUtil = (tl) => {
      if (!tl || tl.length === 0) return '0.0%'
      const total = tl[tl.length - 1].end
      const busy = tl.filter((s) => !s.isIdle).reduce((acc, s) => acc + (s.end - s.start), 0)
      return total > 0 ? `${((busy / total) * 100).toFixed(1)}%` : '0.0%'
    }

    const algos = [
      { name: 'FCFS', runner: () => calculateFCFS(processes) },
      { name: 'SJF', runner: () => calculateSJF(processes) },
      { name: 'Priority', runner: () => calculatePriority(processes) },
      { name: 'Round Robin', runner: () => calculateRoundRobin(processes, tq), extra: `TQ=${tq}` },
      { name: 'SRTF', runner: () => calculateSRTF(processes) },
      { name: 'MLQ', runner: () => calculateMLQ(processes, tq), extra: `Q1:RR(TQ=${tq}), Q2:FCFS` },
      { name: 'MLFQ', runner: () => calculateMLFQ(processes), extra: 'Q1:RR(TQ=2)➔Q2:FCFS' },
    ]

    const results = algos
      .map((item) => {
        const res = item.runner()
        if (!res) return null
        const cs =
          res.metrics.contextSwitches !== undefined
            ? res.metrics.contextSwitches
            : getContextSwitches(res.timeline)
        const cpu = getCpuUtil(res.timeline)
        return {
          name: item.name,
          extra: item.extra || null,
          avgWaitingTime: Number(res.metrics.avgWaitingTime),
          avgTurnaroundTime: Number(res.metrics.avgTurnaroundTime),
          avgResponseTime: Number(res.metrics.avgResponseTime),
          cpuUtilization: cpu,
          contextSwitches: cs,
        }
      })
      .filter(Boolean)

    setComparisonResults(results)
    setError('')
  }

  const handleRunAlgorithm = () => {
    if (processes.length === 0) {
      setError('Please add at least one process or load the example.')
      return null
    }

    if (selectedAlgorithm === 'Round Robin' || selectedAlgorithm === 'MLQ') {
      const tqNum = Number(timeQuantum)
      if (isNaN(tqNum) || tqNum <= 0) {
        setError('Time Quantum must be a positive number greater than 0.')
        return null
      }
    }

    setError('')

    let result = null
    if (selectedAlgorithm === 'FCFS') {
      result = calculateFCFS(processes)
    } else if (selectedAlgorithm === 'SJF') {
      result = calculateSJF(processes)
    } else if (selectedAlgorithm === 'SRTF') {
      result = calculateSRTF(processes)
    } else if (selectedAlgorithm === 'Priority') {
      result = calculatePriority(processes)
    } else if (selectedAlgorithm === 'Round Robin') {
      result = calculateRoundRobin(processes, timeQuantum)
    } else if (selectedAlgorithm === 'MLQ') {
      result = calculateMLQ(processes, timeQuantum)
    } else if (selectedAlgorithm === 'MLFQ') {
      result = calculateMLFQ(processes)
    }

    if (result) {
      setProcesses(result.processes)
      setTimeline(result.timeline)
      setMetrics(result.metrics)
      setLastExecutedAlgo(selectedAlgorithm)
      setIsPlaying(false)
      setSimTime(0)
      return result
    }
    return null
  }

  /* ── Interactive Simulation Controls ── */
  const handleStartSim = () => {
    if (processes.length === 0) {
      setError('Please add at least one process or load the example.')
      return
    }
    if (timeline.length === 0) {
      const res = handleRunAlgorithm()
      if (res && res.timeline.length > 0) {
        setSimTime(0)
        setIsPlaying(true)
      }
      return
    }
    if (simTime >= maxTime) {
      setSimTime(0)
    }
    setIsPlaying(true)
  }

  const handlePauseSim = () => {
    setIsPlaying(false)
  }

  const handleStepSim = () => {
    if (processes.length === 0) {
      setError('Please add at least one process or load the example.')
      return
    }
    setIsPlaying(false)
    if (timeline.length === 0) {
      const res = handleRunAlgorithm()
      if (res && res.timeline.length > 0) {
        setSimTime(1)
      }
      return
    }
    setSimTime((prev) => Math.min(maxTime, prev + 1))
  }

  const handleResetSim = () => {
    setIsPlaying(false)
    setSimTime(0)
  }

  /* ── Live State Computation at simTime ── */
  let activeSegment = null
  let currentRunningPid = 'IDLE'
  let isCompletedAll = false

  if (timeline.length > 0) {
    if (simTime >= maxTime) {
      isCompletedAll = true
      currentRunningPid = 'DONE'
    } else {
      activeSegment = timeline.find((seg) => seg.start <= simTime && simTime < seg.end)
      if (activeSegment) {
        currentRunningPid = activeSegment.isIdle ? 'IDLE' : activeSegment.pid
      }
    }
  }

  const getProcessRemainingTime = (p) => {
    if (timeline.length === 0) return p.burstTime
    let executed = 0
    for (const seg of timeline) {
      if (seg.pid === p.pid) {
        if (simTime >= seg.end) {
          executed += seg.end - seg.start
        } else if (simTime > seg.start && simTime < seg.end) {
          executed += simTime - seg.start
        }
      }
    }
    return Math.max(0, p.burstTime - executed)
  }

  const getProcessLiveStatus = (p) => {
    if (timeline.length === 0) return p.status || 'NEW'
    if (simTime < p.arrivalTime) return 'NEW'
    if (p.completionTime !== null && simTime >= p.completionTime) return 'COMPLETED'
    if (p.pid === currentRunningPid) return 'RUNNING'
    return 'READY'
  }

  const runningProcess = processes.find((p) => p.pid === currentRunningPid)
  const runningRemaining =
    runningProcess ? getProcessRemainingTime(runningProcess) : null

  const newProcesses = processes.filter((p) => getProcessLiveStatus(p) === 'NEW')
  const readyProcesses = processes.filter((p) => getProcessLiveStatus(p) === 'READY')
  const runningProcesses = processes.filter((p) => getProcessLiveStatus(p) === 'RUNNING')
  const completedProcessesList = processes.filter((p) => getProcessLiveStatus(p) === 'COMPLETED')

  /* ── Metrics Dashboard Calculations ── */
  const totalSimTime = timeline.length > 0 ? timeline[timeline.length - 1].end : 0
  const cpuBusyTime = timeline.filter((t) => !t.isIdle).reduce((acc, t) => acc + (t.end - t.start), 0)
  const cpuUtilization = totalSimTime > 0 ? `${((cpuBusyTime / totalSimTime) * 100).toFixed(1)}%` : '0.0%'
  const completedProcsCount = processes.filter((p) => p.completionTime !== null).length
  const throughput = totalSimTime > 0 ? `${(completedProcsCount / totalSimTime).toFixed(2)} procs/unit` : '0.00 procs/unit'

  let calculatedContextSwitches = 0
  if (metrics && metrics.contextSwitches !== undefined) {
    calculatedContextSwitches = metrics.contextSwitches
  } else if (timeline.length > 0) {
    let lastPid = null
    for (const seg of timeline) {
      if (!seg.isIdle) {
        if (lastPid !== null && lastPid !== seg.pid) {
          calculatedContextSwitches++
        }
        lastPid = seg.pid
      }
    }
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
          <a href="#process-manager" className="nav-link">Processes</a>
          <a href="#comparison" className="nav-link">Comparison</a>
          <a href="#analytics" className="nav-link">Analytics</a>
          <a href="#algorithms" className="nav-link">Algorithms</a>
        </nav>
      </header>

      <main>
        {/* ── HERO & HOME DASHBOARD ── */}
        <section id="home" className="hero glass-card">
          <div className="hero-top-badge">
            <span className="hero-badge">⚡ CPU Scheduling Visualizer &amp; Benchmarking Suite</span>
          </div>
          <h1 className="hero-title">
            OS-Sim<span className="accent">X</span>
          </h1>
          <h2 className="hero-subtitle">
            Interactive Operating System Process Scheduling &amp; Visualization Platform
          </h2>
          <p className="hero-desc">
            Simulate, analyze, and benchmark real-time CPU scheduling algorithms with interactive execution controls, live process state transitions, Gantt charts, and performance metrics.
          </p>
          <div className="hero-actions">
            <a href="#simulator" className="btn-primary">
              ▶ Start Simulation
            </a>
            <a href="#comparison" className="btn-secondary">
              ⚖ Compare Algorithms
            </a>
            <a href="#process-manager" className="btn-secondary">
              📋 Process Manager
            </a>
            <a href="#algorithms" className="btn-secondary">
              ⚡ Explore Algorithms
            </a>
          </div>

          {/* ── LIVE SYSTEM OVERVIEW STRIP ── */}
          <div className="hero-stats-strip">
            <div className="hero-stat-card">
              <div className="hero-stat-icon">📦</div>
              <div className="hero-stat-info">
                <span className="hero-stat-lbl">Processes Loaded</span>
                <span className="hero-stat-val highlight-blue">{processes.length} Processes</span>
                <span className="hero-stat-sub">
                  {processes.length > 0 ? processes.map((p) => p.pid).join(', ') : 'Empty Queue'}
                </span>
              </div>
            </div>

            <div className="hero-stat-card">
              <div className="hero-stat-icon">⚙️</div>
              <div className="hero-stat-info">
                <span className="hero-stat-lbl">Active Algorithm</span>
                <span className="hero-stat-val highlight-cyan">{lastExecutedAlgo || selectedAlgorithm}</span>
                <span className="hero-stat-sub">
                  {selectedAlgorithm === 'Round Robin' || selectedAlgorithm === 'MLQ'
                    ? `Time Quantum: ${timeQuantum}`
                    : 'Standard Mode'}
                </span>
              </div>
            </div>

            <div className="hero-stat-card">
              <div className="hero-stat-icon">⏱️</div>
              <div className="hero-stat-info">
                <span className="hero-stat-lbl">Simulation Clock</span>
                <span className="hero-stat-val highlight-purple">
                  {simTime} <small style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>/ {maxTime} units</small>
                </span>
                <span className="hero-stat-sub">
                  {isPlaying ? '▶ Executing Live' : simTime >= maxTime && maxTime > 0 ? '✓ Complete' : '⏸ Ready / Standby'}
                </span>
              </div>
            </div>

            <div className="hero-stat-card">
              <div className="hero-stat-icon">📊</div>
              <div className="hero-stat-info">
                <span className="hero-stat-lbl">CPU Utilization</span>
                <span className="hero-stat-val highlight-green">{metrics ? cpuUtilization : '-'}</span>
                <span className="hero-stat-sub">
                  {metrics ? `Avg TAT: ${metrics.avgTurnaroundTime}` : 'Run simulation to evaluate'}
                </span>
              </div>
            </div>
          </div>

          {/* ── CORE CAPABILITIES PREVIEW ── */}
          <div className="hero-features-grid">
            <div className="hero-feature-item">
              <span className="feat-icon">🎮</span>
              <div>
                <strong>Step-by-Step Simulation</strong>
                <p>Play, pause, single-step execution, and adjust speeds in real time.</p>
              </div>
            </div>
            <div className="hero-feature-item">
              <span className="feat-icon">📊</span>
              <div>
                <strong>Dynamic Gantt Chart</strong>
                <p>Color-coded CPU timeline blocks with start/end duration scales.</p>
              </div>
            </div>
            <div className="hero-feature-item">
              <span className="feat-icon">🔄</span>
              <div>
                <strong>Process State Tracking</strong>
                <p>Live categorization into NEW, READY, RUNNING, and COMPLETED.</p>
              </div>
            </div>
            <div className="hero-feature-item">
              <span className="feat-icon">⚖️</span>
              <div>
                <strong>7 Scheduling Algorithms</strong>
                <p>Benchmark FCFS, SJF, SRTF, Priority, Round Robin, MLQ &amp; MLFQ.</p>
              </div>
            </div>
          </div>
        </section>

        {/* ── CPU VISUALIZATION & INTERACTIVE CONTROLS ── */}
        <section id="simulator" className="cpu-section">
          <h2 className="section-title">CPU &amp; Process State Visualizer</h2>

          {/* Interactive Controls Bar */}
          <div className="sim-controls-panel glass-card">
            <div className="sim-control-item">
              <span className="sim-ctrl-label">Current Time</span>
              <span className="sim-clock-val">
                {timeline.length > 0 ? (
                  <>
                    <strong className="clock-num">{simTime}</strong>
                    <span className="clock-max"> / {maxTime}</span>
                  </>
                ) : (
                  <strong className="clock-num">0</strong>
                )}
              </span>
            </div>

            <div className="sim-action-buttons">
              {!isPlaying ? (
                <button type="button" className="btn-ctrl-play" onClick={handleStartSim}>
                  ▶ Start
                </button>
              ) : (
                <button type="button" className="btn-ctrl-pause" onClick={handlePauseSim}>
                  ⏸ Pause
                </button>
              )}
              <button
                type="button"
                className="btn-ctrl-step"
                onClick={handleStepSim}
                disabled={timeline.length > 0 && simTime >= maxTime}
              >
                ⏭ Step
              </button>
              <button type="button" className="btn-ctrl-reset" onClick={handleResetSim}>
                ↻ Reset
              </button>
            </div>

            <div className="sim-speed-selector">
              <span className="sim-ctrl-label">Speed</span>
              <div className="speed-pills">
                {['slow', 'normal', 'fast'].map((s) => (
                  <button
                    key={s}
                    type="button"
                    className={`speed-pill ${speed === s ? 'active' : ''}`}
                    onClick={() => setSpeed(s)}
                  >
                    {s.charAt(0).toUpperCase() + s.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="cpu-vis-wrapper">
            {/* CPU Panel */}
            <div className="cpu-block glass-card">
              <div className="cpu-label">CPU ⚡</div>
              <div className="cpu-process running-pulse">
                {timeline.length > 0 ? (
                  isCompletedAll ? (
                    <div className="cpu-state-box">
                      <span className="cpu-pid-highlight">ALL DONE</span>
                      <span className="status-badge status-completed">COMPLETED</span>
                    </div>
                  ) : currentRunningPid === 'IDLE' ? (
                    <div className="cpu-state-box">
                      <span className="cpu-pid-highlight" style={{ color: 'var(--amber)' }}>CPU IDLE</span>
                      <span
                        className="status-badge"
                        style={{
                          color: 'var(--amber)',
                          background: 'rgba(251,191,36,0.15)',
                          borderColor: 'rgba(251,191,36,0.3)',
                        }}
                      >
                        IDLE
                      </span>
                    </div>
                  ) : (
                    <div className="cpu-state-box">
                      <span className="cpu-pid-highlight">{currentRunningPid}</span>
                      <span className="status-badge">RUNNING</span>
                    </div>
                  )
                ) : (
                  <div className="cpu-state-box">
                    <span className="cpu-pid-highlight">{processes.length > 0 ? processes[0].pid : 'P1'}</span>
                    <span className="status-badge">STANDBY</span>
                  </div>
                )}
              </div>

              {/* CPU Live Stats */}
              <div className="cpu-info-grid">
                <div className="cpu-info-col">
                  <span className="cpu-info-lbl">Current Time</span>
                  <span className="cpu-info-data">{simTime}</span>
                </div>
                <div className="cpu-info-col">
                  <span className="cpu-info-lbl">Remaining</span>
                  <span className="cpu-info-data highlight-green">
                    {runningRemaining !== null
                      ? `${runningRemaining} units`
                      : timeline.length > 0
                        ? '-'
                        : processes.length > 0
                          ? `${processes[0].burstTime} units`
                          : '-'}
                  </span>
                </div>
              </div>
            </div>

            <div className="connector">
              <span className="connector-line"></span>
              <span className="connector-arrow">▼</span>
            </div>

            {/* Ready Queue Panel */}
            <div className="queue-block glass-card">
              <div className="queue-label">READY QUEUE</div>
              <div className="queue-items">
                {timeline.length > 0 ? (
                  readyProcesses.length > 0 ? (
                    readyProcesses.map((p, idx) => (
                      <span key={p.pid} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span className="q-item">{p.pid}</span>
                        {idx < readyProcesses.length - 1 && <span className="q-arrow">→</span>}
                      </span>
                    ))
                  ) : (
                    <span className="q-empty-text">Queue Empty</span>
                  )
                ) : processes.length > 0 ? (
                  processes.map((p, idx) => (
                    <span key={p.pid} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span className="q-item">{p.pid}</span>
                      {idx < processes.length - 1 && <span className="q-arrow">→</span>}
                    </span>
                  ))
                ) : (
                  <>
                    <span className="q-item">P2</span>
                    <span className="q-arrow">→</span>
                    <span className="q-item">P3</span>
                    <span className="q-arrow">→</span>
                    <span className="q-item">P4</span>
                    <span className="q-arrow">→</span>
                    <span className="q-item">P1</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* ── PROCESS STATES CATEGORIES PANEL ── */}
          <div className="glass-card process-states-panel">
            <h3 className="result-card-title">Process States</h3>
            <div className="state-categories-grid">
              {/* NEW */}
              <div className="state-category-column category-new">
                <div className="state-cat-header">
                  <span className="state-cat-badge badge-new">NEW</span>
                  <span className="state-cat-count">{newProcesses.length}</span>
                </div>
                <div className="state-chips-container">
                  {newProcesses.length > 0 ? (
                    newProcesses.map((p) => (
                      <div key={p.pid} className="state-proc-card card-new">
                        <span className="state-card-pid">{p.pid}</span>
                        <span className="state-card-sub">AT: {p.arrivalTime}</span>
                      </div>
                    ))
                  ) : (
                    <span className="state-none-text">None</span>
                  )}
                </div>
              </div>

              {/* READY */}
              <div className="state-category-column category-ready">
                <div className="state-cat-header">
                  <span className="state-cat-badge badge-ready">READY</span>
                  <span className="state-cat-count">{readyProcesses.length}</span>
                </div>
                <div className="state-chips-container">
                  {readyProcesses.length > 0 ? (
                    readyProcesses.map((p) => (
                      <div key={p.pid} className="state-proc-card card-ready">
                        <span className="state-card-pid">{p.pid}</span>
                        <span className="state-card-sub">Rem: {getProcessRemainingTime(p)}</span>
                      </div>
                    ))
                  ) : (
                    <span className="state-none-text">None</span>
                  )}
                </div>
              </div>

              {/* RUNNING */}
              <div className="state-category-column category-running">
                <div className="state-cat-header">
                  <span className="state-cat-badge badge-running">RUNNING</span>
                  <span className="state-cat-count">{runningProcesses.length}</span>
                </div>
                <div className="state-chips-container">
                  {runningProcesses.length > 0 ? (
                    runningProcesses.map((p) => (
                      <div key={p.pid} className="state-proc-card card-running running-pulse">
                        <span className="state-card-pid">{p.pid}</span>
                        <span className="state-card-sub">RUNNING</span>
                        <span className="state-card-meta">Rem: {getProcessRemainingTime(p)}</span>
                      </div>
                    ))
                  ) : (
                    <span className="state-none-text">
                      {timeline.length > 0 && currentRunningPid === 'IDLE' ? 'CPU IDLE' : 'None'}
                    </span>
                  )}
                </div>
              </div>

              {/* COMPLETED */}
              <div className="state-category-column category-completed">
                <div className="state-cat-header">
                  <span className="state-cat-badge badge-completed">COMPLETED</span>
                  <span className="state-cat-count">{completedProcessesList.length}</span>
                </div>
                <div className="state-chips-container">
                  {completedProcessesList.length > 0 ? (
                    completedProcessesList.map((p) => (
                      <div key={p.pid} className="state-proc-card card-completed">
                        <span className="state-card-pid">{p.pid}</span>
                        <span className="state-card-sub">
                          {p.completionTime !== null ? `CT: ${p.completionTime}` : 'Done'}
                        </span>
                      </div>
                    ))
                  ) : (
                    <span className="state-none-text">None</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── PROCESS MANAGER ── */}
        <section id="process-manager" className="pm-section">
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
                <div className="pm-field">
                  <label htmlFor="queue-select">Queue (MLQ)</label>
                  <select
                    id="queue-select"
                    className="algo-dropdown"
                    value={queue}
                    onChange={(e) => setQueue(e.target.value)}
                  >
                    <option value="High">High (Q1: RR)</option>
                    <option value="Low">Low (Q2: FCFS)</option>
                  </select>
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

              {/* ── ALGORITHM CONTROLS BAR ── */}
              <div className="algo-control-box">
                <label className="algo-select-label" htmlFor="algo-select">Algorithm</label>
                <select
                  id="algo-select"
                  className="algo-dropdown"
                  value={selectedAlgorithm}
                  onChange={(e) => setSelectedAlgorithm(e.target.value)}
                >
                  <option value="FCFS">FCFS (First Come First Serve)</option>
                  <option value="SJF">SJF (Shortest Job First)</option>
                  <option value="SRTF">SRTF (Shortest Remaining Time First)</option>
                  <option value="Priority">Priority (Non-Preemptive)</option>
                  <option value="Round Robin">Round Robin (Preemptive)</option>
                  <option value="MLQ">MLQ (Multilevel Queue - High: RR, Low: FCFS)</option>
                  <option value="MLFQ">MLFQ (Multilevel Feedback Queue - Q1: RR, Q2: FCFS)</option>
                </select>

                {(selectedAlgorithm === 'Round Robin' || selectedAlgorithm === 'MLQ') && (
                  <div className="tq-control">
                    <label className="algo-select-label" htmlFor="tq-input">
                      {selectedAlgorithm === 'MLQ' ? 'Queue 1 (High Priority) Time Quantum' : 'Time Quantum'}
                    </label>
                    <input
                      id="tq-input"
                      type="number"
                      min="1"
                      placeholder="2"
                      className="tq-input"
                      value={timeQuantum}
                      onChange={(e) => setTimeQuantum(e.target.value)}
                    />
                  </div>
                )}

                {selectedAlgorithm === 'MLQ' && (
                  <div className="algo-info-box">
                    <span className="algo-info-tag">MLQ Rules</span>
                    <p className="algo-info-text">
                      <strong>Queue 1 (High):</strong> Round Robin (TQ = {timeQuantum})<br />
                      <strong>Queue 2 (Low):</strong> FCFS<br />
                      <em>High Priority Queue is always served before Low Priority Queue.</em>
                    </p>
                  </div>
                )}

                {selectedAlgorithm === 'MLFQ' && (
                  <div className="algo-info-box">
                    <span className="algo-info-tag">MLFQ Feedback Rules</span>
                    <p className="algo-info-text">
                      <strong>Queue 1:</strong> Round Robin (Quantum = 2)<br />
                      <strong>Queue 2:</strong> FCFS<br />
                      <em>New processes enter Q1. If a process uses its full 2-unit quantum without finishing, it is demoted to Q2. Q1 interrupts Q2.</em>
                    </p>
                  </div>
                )}

                <div className="algo-btn-row">
                  <button
                    type="button"
                    className="btn-run-algo"
                    onClick={handleRunAlgorithm}
                  >
                    ▶ Run {selectedAlgorithm}
                  </button>
                  <button
                    type="button"
                    className="btn-compare-algo"
                    onClick={handleCompareAlgorithms}
                  >
                    ⚖ Compare
                  </button>
                </div>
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
                        <th>Queue</th>
                        <th>Start</th>
                        <th>Completion</th>
                        <th>Turnaround</th>
                        <th>Waiting</th>
                        <th>Response</th>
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
                            <span className={`proc-queue-badge queue-${(p.queue || 'High').toLowerCase()}`}>
                              {p.queue || 'High'}
                            </span>
                          </td>
                          <td>{p.startTime !== null ? p.startTime : '-'}</td>
                          <td>{p.completionTime !== null ? p.completionTime : '-'}</td>
                          <td>{p.turnaroundTime !== null ? p.turnaroundTime : '-'}</td>
                          <td>{p.waitingTime !== null ? p.waitingTime : '-'}</td>
                          <td>{p.responseTime !== null ? p.responseTime : '-'}</td>
                          <td>
                            <span className={`proc-status-badge status-${getProcessLiveStatus(p).toLowerCase()}`}>
                              {getProcessLiveStatus(p)}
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

        {/* ── ALGORITHM COMPARISON SECTION ── */}
        <section id="comparison" className="comparison-section">
          <div className="section-header-row">
            <h2 className="section-title">Algorithm Comparison</h2>
            <button
              type="button"
              className="btn-primary"
              onClick={handleCompareAlgorithms}
            >
              ⚖ Compare Algorithms
            </button>
          </div>

          {!comparisonResults ? (
            <div className="glass-card comparison-empty-card">
              <div className="pm-empty">
                <span className="pm-empty-icon">⚖</span>
                <p>
                  {processes.length === 0
                    ? 'Add processes before comparing algorithms.'
                    : 'Ready to compare scheduling algorithms.'}
                </p>
                <p className="pm-empty-hint">
                  {processes.length === 0
                    ? 'Add processes in the Process Manager or load the example dataset.'
                    : 'Click "Compare Algorithms" to benchmark FCFS, SJF, Priority, Round Robin, and SRTF.'}
                </p>
                {processes.length > 0 && (
                  <button
                    type="button"
                    className="btn-primary"
                    style={{ marginTop: '0.85rem' }}
                    onClick={handleCompareAlgorithms}
                  >
                    ⚖ Compare Algorithms
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="glass-card comparison-table-card">
              <div className="pm-table-header">
                <h3 className="result-card-title" style={{ marginBottom: 0 }}>
                  Comparative Performance Breakdown
                </h3>
                <span className="state-cat-count">{comparisonResults.length} Algorithms Tested</span>
              </div>

              <div className="pm-table-scroll">
                <table className="pm-table comparison-table">
                  <thead>
                    <tr>
                      <th>Algorithm</th>
                      <th>Avg WT</th>
                      <th>Avg TAT</th>
                      <th>Avg RT</th>
                      <th>CPU Util</th>
                      <th>Context Switches</th>
                    </tr>
                  </thead>
                  <tbody>
                    {comparisonResults.map((r) => (
                      <tr key={r.name}>
                        <td className="algo-name-cell">
                          <strong>{r.name}</strong>
                          {r.extra && <span className="algo-badge-tq">{r.extra}</span>}
                        </td>
                        <td className="highlight-green font-bold">{r.avgWaitingTime.toFixed(2)}</td>
                        <td className="highlight-cyan font-bold">{r.avgTurnaroundTime.toFixed(2)}</td>
                        <td className="highlight-purple font-bold">{r.avgResponseTime.toFixed(2)}</td>
                        <td className="highlight-amber font-bold">{r.cpuUtilization}</td>
                        <td className="font-bold">{r.contextSwitches}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* ── CSS Bar Visualization ── */}
              <div className="comparison-visuals">
                <h4 className="visual-subtitle">Average Waiting Time Comparison</h4>
                <div className="comparison-bars">
                  {(() => {
                    const maxWT = Math.max(...comparisonResults.map((r) => r.avgWaitingTime), 1)
                    return comparisonResults.map((r) => {
                      const pct = Math.max(8, Math.min(100, (r.avgWaitingTime / maxWT) * 100))
                      return (
                        <div key={r.name} className="comp-bar-row">
                          <span className="comp-bar-label">{r.name}</span>
                          <div className="comp-bar-track">
                            <div
                              className={`comp-bar-fill fill-${r.name.toLowerCase().replace(/\s+/g, '')}`}
                              style={{ width: `${pct}%` }}
                            >
                              <span className="comp-bar-val">{r.avgWaitingTime.toFixed(2)}</span>
                            </div>
                          </div>
                        </div>
                      )
                    })
                  })()}
                </div>
              </div>
            </div>
          )}
        </section>

        {/* ── SCHEDULING METRICS DASHBOARD & RESULTS ── */}
        <section id="analytics" className="results-section">
          <div className="section-header-row">
            <h2 className="section-title">
              {metrics ? `${lastExecutedAlgo || selectedAlgorithm} Metrics Dashboard` : 'Scheduling Metrics Dashboard'}
            </h2>
            {metrics && (
              <span className="status-badge" style={{ textTransform: 'uppercase' }}>
                Algorithm: {lastExecutedAlgo || selectedAlgorithm}
              </span>
            )}
          </div>

          {!metrics ? (
            <div className="glass-card metrics-empty-card">
              <div className="pm-empty">
                <span className="pm-empty-icon">📊</span>
                <p>No simulation results yet.</p>
                <p className="pm-empty-hint">Run a scheduling algorithm or start the simulation to see performance metrics and process breakdown.</p>
              </div>
            </div>
          ) : (
            <>
              {/* ── 6 METRIC CARDS GRID ── */}
              <div className="metrics-cards-grid">
                {/* Average WT */}
                <div className="glass-card metric-dash-card card-glow-green">
                  <div className="metric-card-top">
                    <span className="metric-card-title">Average WT</span>
                    <span className="metric-icon">⏳</span>
                  </div>
                  <div className="metric-card-val highlight-green">{metrics.avgWaitingTime}</div>
                  <div className="metric-card-sub">Waiting Time (TAT − BT)</div>
                </div>

                {/* Average TAT */}
                <div className="glass-card metric-dash-card card-glow-cyan">
                  <div className="metric-card-top">
                    <span className="metric-card-title">Average TAT</span>
                    <span className="metric-icon">🔄</span>
                  </div>
                  <div className="metric-card-val highlight-cyan">{metrics.avgTurnaroundTime}</div>
                  <div className="metric-card-sub">Turnaround Time (CT − AT)</div>
                </div>

                {/* Average RT */}
                <div className="glass-card metric-dash-card card-glow-purple">
                  <div className="metric-card-top">
                    <span className="metric-card-title">Average RT</span>
                    <span className="metric-icon">⚡</span>
                  </div>
                  <div className="metric-card-val highlight-purple">{metrics.avgResponseTime}</div>
                  <div className="metric-card-sub">Response Time (ST − AT)</div>
                </div>

                {/* CPU Utilization */}
                <div className="glass-card metric-dash-card card-glow-amber">
                  <div className="metric-card-top">
                    <span className="metric-card-title">CPU Utilization</span>
                    <span className="metric-icon">🔥</span>
                  </div>
                  <div className="metric-card-val highlight-amber">{cpuUtilization}</div>
                  <div className="metric-card-sub">{cpuBusyTime} / {totalSimTime} time units busy</div>
                </div>

                {/* Throughput */}
                <div className="glass-card metric-dash-card card-glow-blue">
                  <div className="metric-card-top">
                    <span className="metric-card-title">Throughput</span>
                    <span className="metric-icon">📈</span>
                  </div>
                  <div className="metric-card-val highlight-cyan">{throughput}</div>
                  <div className="metric-card-sub">{completedProcsCount} procs / {totalSimTime} units</div>
                </div>

                {/* Context Switches */}
                <div className="glass-card metric-dash-card card-glow-rose">
                  <div className="metric-card-top">
                    <span className="metric-card-title">Context Switches</span>
                    <span className="metric-icon">🔀</span>
                  </div>
                  <div className="metric-card-val highlight-amber">{calculatedContextSwitches}</div>
                  <div className="metric-card-sub">CPU Process Preemptions/Switches</div>
                </div>
              </div>

              {/* ── PROCESS-LEVEL METRICS TABLE ── */}
              <div className="glass-card proc-metrics-card">
                <div className="pm-table-header">
                  <h3 className="result-card-title" style={{ marginBottom: 0 }}>
                    Process-Level Metrics Table
                  </h3>
                  <span className="state-cat-count">{processes.length} Processes</span>
                </div>
                <div className="pm-table-scroll">
                  <table className="pm-table">
                    <thead>
                      <tr>
                        <th>PID</th>
                        <th>Queue</th>
                        <th>Arrival Time</th>
                        <th>Burst Time</th>
                        <th>Start Time</th>
                        <th>Completion Time</th>
                        <th>Waiting Time</th>
                        <th>Turnaround Time</th>
                        <th>Response Time</th>
                      </tr>
                    </thead>
                    <tbody>
                      {processes.map((p) => (
                        <tr key={p.pid}>
                          <td className="pid-cell">{p.pid}</td>
                          <td>
                            <span className={`proc-queue-badge queue-${(p.queue || 'High').toLowerCase()}`}>
                              {p.queue || 'High'}
                            </span>
                          </td>
                          <td>{p.arrivalTime}</td>
                          <td>{p.burstTime}</td>
                          <td>{p.startTime !== null ? p.startTime : '-'}</td>
                          <td>{p.completionTime !== null ? p.completionTime : '-'}</td>
                          <td className="highlight-green font-bold">{p.waitingTime !== null ? p.waitingTime : '-'}</td>
                          <td className="highlight-cyan font-bold">{p.turnaroundTime !== null ? p.turnaroundTime : '-'}</td>
                          <td className="highlight-purple font-bold">{p.responseTime !== null ? p.responseTime : '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* ── EXECUTION TIMELINE CARD ── */}
              <div className="glass-card timeline-card" style={{ marginTop: '1.25rem' }}>
                <h3 className="result-card-title">Execution Timeline</h3>
                <div className="timeline-chips">
                  {timeline.map((seg, idx) => (
                    <div
                      key={idx}
                      className={`timeline-chip ${seg.isIdle ? 'chip-idle' : 'chip-process'}`}
                    >
                      <span className="chip-pid">{seg.pid}</span>
                      <span className="chip-range">{seg.start} → {seg.end}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* ── GANTT CHART VISUALIZATION ── */}
              <div className="glass-card gantt-container">
                <div className="gantt-header">
                  <h3 className="result-card-title">Gantt Chart (CPU Timeline)</h3>
                  <div className="gantt-legend">
                    {Array.from(new Set(timeline.map((t) => t.pid))).map((pid) => (
                      <span
                        key={pid}
                        className={`legend-item ${pid === 'IDLE' ? 'legend-idle' : `legend-proc legend-${pid.toLowerCase()}`}`}
                      >
                        <span className="legend-dot"></span>
                        {pid}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="gantt-scroll-wrap">
                  <div className="gantt-chart">
                    {/* Process Bars Row */}
                    <div className="gantt-bar-row">
                      {timeline.map((seg, idx) => {
                        const duration = seg.end - seg.start
                        const isActive =
                          timeline.length > 0 &&
                          seg.start <= simTime &&
                          (simTime < seg.end || (simTime === maxTime && idx === timeline.length - 1))
                        return (
                          <div
                            key={idx}
                            className={`gantt-block ${seg.isIdle ? 'gantt-idle' : `gantt-proc block-${seg.pid.toLowerCase()}`} ${isActive ? 'gantt-block-active' : ''}`}
                            style={{ flex: `${duration} 0 ${Math.max(70, duration * 28)}px` }}
                            title={`${seg.pid}: ${seg.start} → ${seg.end} (${duration} units)`}
                          >
                            <span className="gantt-block-pid">{seg.pid}</span>
                            <span className="gantt-block-range">{seg.start} → {seg.end}</span>
                          </div>
                        )
                      })}
                    </div>

                    {/* Time Scale Axis */}
                    <div className="gantt-time-axis">
                      {timeline.map((seg, idx) => {
                        const duration = seg.end - seg.start
                        const isLast = idx === timeline.length - 1
                        return (
                          <div
                            key={idx}
                            className="gantt-tick-group"
                            style={{ flex: `${duration} 0 ${Math.max(70, duration * 28)}px` }}
                          >
                            <span className="gantt-tick-mark tick-start-mark"></span>
                            <span className="gantt-tick-label tick-start">{seg.start}</span>
                            {isLast && (
                              <>
                                <span className="gantt-tick-mark tick-end-mark"></span>
                                <span className="gantt-tick-label tick-end">{seg.end}</span>
                              </>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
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
        <section id="status" className="status-section glass-card">
          <div className="status-inner">
            <div className="status-icon">🚀</div>
            <div>
              <h2 className="status-title">Scheduling Engine</h2>
              <p className="status-label">FCFS &bull; SJF &bull; SRTF &bull; Priority &bull; Round Robin Active</p>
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
