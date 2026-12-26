export type MidiTransferTask = () => void | Promise<void>

type QueuedTask = {
  group?: string
  key?: string
  minimumIntervalMs?: number
  run: MidiTransferTask
  resolve: () => void
  reject: (reason: unknown) => void
}

export type MidiTransferQueueOptions = {
  minimumIntervalMs?: number
}

export type MidiTransferOptions = {
  /** A batch whose waiting work can be cancelled without dropping unrelated MIDI traffic. */
  group?: string
  /** The gap before this transfer, in place of the queue's own minimum interval. */
  minimumIntervalMs?: number
}

/** A transfer that was dropped before it ran, as opposed to one the MIDI port rejected. */
export class MidiTransferCancelledError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'MidiTransferCancelledError'
  }
}

/**
 * Serialises MIDI writes and optionally coalesces pending parameter edits.
 * Bulk-transfer tasks should be enqueued without a key so every chunk is sent.
 * Live edits should share a key per parameter so only the latest pending value wins.
 */
export class MidiTransferQueue {
  private readonly minimumIntervalMs: number
  private queue: QueuedTask[] = []
  private running = false
  private lastRunAt = 0
  private heldUntil = 0

  constructor({ minimumIntervalMs = 0 }: MidiTransferQueueOptions = {}) {
    this.minimumIntervalMs = Math.max(0, minimumIntervalMs)
  }

  enqueue(
    run: MidiTransferTask,
    key?: string,
    { group, minimumIntervalMs }: MidiTransferOptions = {},
  ) {
    return new Promise<void>((resolve, reject) => {
      const task = { group, key, minimumIntervalMs, run, resolve, reject }
      if (key) {
        // An unkeyed task is an ordering barrier: a later edit cannot replace an earlier one.
        const barrier = this.queue.findLastIndex((pending) => !pending.key)
        const pendingIndex = this.queue.findIndex(
          (pending, index) => index > barrier && pending.key === key,
        )

        if (pendingIndex >= 0) {
          const replaced = this.queue[pendingIndex]
          replaced.resolve()
          this.queue[pendingIndex] = task
          return
        }
      }

      this.queue.push(task)
      void this.drain()
    })
  }

  /** Keeps waiting transfers back while the device takes something sent outside the queue. */
  hold(durationMs: number) {
    this.heldUntil = Math.max(this.heldUntil, performance.now() + durationMs)
  }

  clear(reason = 'MIDI transfer queue was cleared.') {
    const error = new MidiTransferCancelledError(reason)
    this.queue.splice(0).forEach((task) => task.reject(error))
  }

  clearGroup(group: string, reason = 'MIDI transfer batch was cancelled.') {
    const error = new MidiTransferCancelledError(reason)
    const kept: QueuedTask[] = []
    this.queue.forEach((task) => {
      if (task.group === group) task.reject(error)
      else kept.push(task)
    })
    this.queue = kept
  }

  private async drain() {
    if (this.running) {
      return
    }

    this.running = true

    while (this.queue.length > 0) {
      const now = performance.now()
      const interval = Math.max(0, this.queue[0].minimumIntervalMs ?? this.minimumIntervalMs)
      const delay = Math.max(this.lastRunAt + interval, this.heldUntil) - now

      if (delay > 0) {
        await new Promise((resolve) => window.setTimeout(resolve, delay))
        // A hold or a cancellation may have arrived while waiting.
        continue
      }

      const task = this.queue.shift()!

      try {
        await task.run()
        this.lastRunAt = performance.now()
        task.resolve()
      } catch (error) {
        task.reject(error)
      }
    }

    this.running = false
  }
}
