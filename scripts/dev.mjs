import { spawn } from 'node:child_process'
import process from 'node:process'

const npmCommand = process.platform === 'win32' ? 'npm.cmd' : 'npm'
const tasks = [
  { name: 'server', cwd: new URL('../server/', import.meta.url), args: ['run', 'dev'] },
  { name: 'frontend', cwd: new URL('../frontend/', import.meta.url), args: ['run', 'dev'] },
]

/** @type {import('node:child_process').ChildProcess[]} */
const children = []
let shuttingDown = false
let exitCode = 0

function stopChildren(signal = 'SIGTERM') {
  if (shuttingDown) return
  shuttingDown = true
  for (const child of children) {
    if (!child.killed) {
      child.kill(signal)
    }
  }
}

for (const task of tasks) {
  const child = spawn(npmCommand, task.args, {
    cwd: task.cwd,
    stdio: 'inherit',
    env: process.env,
  })

  children.push(child)

  child.on('exit', (code, signal) => {
    if (signal && signal !== 'SIGTERM') {
      exitCode = 1
    } else if (typeof code === 'number' && code !== 0) {
      exitCode = code
    }

    stopChildren()
  })
}

process.on('SIGINT', () => {
  exitCode = exitCode || 130
  stopChildren('SIGINT')
})

process.on('SIGTERM', () => {
  exitCode = exitCode || 143
  stopChildren('SIGTERM')
})

process.on('exit', () => {
  stopChildren()
  process.exitCode = exitCode
})
