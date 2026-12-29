import { createInterface } from 'node:readline/promises'
import { Writable } from 'node:stream'

/** Asks on the terminal without showing what is typed. */
export async function readSecret(question: string) {
  if (!process.stdin.isTTY) throw new Error('Run this in a terminal: the password is typed in.')
  const silent = new Writable({ write: (_chunk, _encoding, done) => done() })
  const terminal = createInterface({ input: process.stdin, output: silent, terminal: true })
  // Only now, because typing is shown until the terminal above is ready.
  process.stdout.write(question)
  // Ctrl+C
  terminal.once('SIGINT', () => process.exit(130))
  try {
    return await terminal.question('')
  } finally {
    terminal.close()
    process.stdout.write('\n')
  }
}
