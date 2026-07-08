import { spawn } from 'child_process'

const commands = [
  { name: 'server', command: 'node', args: ['server/index.js'] },
  { name: 'client', command: 'npx', args: ['vite'] },
]

const children = commands.map(({ name, command, args }) => {
  const child = spawn(command, args, {
    stdio: 'inherit',
    shell: process.platform === 'win32',
  })

  child.on('exit', (code, signal) => {
    if (signal) {
      return
    }
    if (code !== 0) {
      console.error(`${name} exited with code ${code}`)
      shutdown(code)
    }
  })

  return child
})

let shuttingDown = false

function shutdown(code = 0) {
  if (shuttingDown) return
  shuttingDown = true

  children.forEach((child) => {
    if (!child.killed) {
      child.kill()
    }
  })

  process.exit(code)
}

process.on('SIGINT', () => shutdown(0))
process.on('SIGTERM', () => shutdown(0))
