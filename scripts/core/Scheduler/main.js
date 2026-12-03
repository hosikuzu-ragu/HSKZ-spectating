// @ts-check

import { system } from "@minecraft/server"

/**
 * @typedef Task
 * @property {number} id
 * @property {() => void} callback
 */

let nextId = 0

class TaskScheduler {
    /** @type {Map<number, Task[]>} */
    static tasks = new Map()

    /**
     * タスクを登録する
     * @param {() => void} callback
     * @param {number} [interval=1] tick間隔
     * @returns {number} タスクID
     */
    static register(callback, interval = 1) {
        const task = {
            id: ++nextId,
            callback
        }

        if (!TaskScheduler.tasks.has(interval)) {
            TaskScheduler.tasks.set(interval, [])
        }

        TaskScheduler.tasks.get(interval)?.push(task)

        return nextId
    }

    /**
     * タスクを削除する
     * @param {number} id
     */
    static delete(id) {
        for (const list of TaskScheduler.tasks.values()) {
            const index = list.findIndex(t => t.id === id)

            if (index !== -1) {
                list.splice(index, 1)
                return
            }
        }
    }
}

system.runInterval(() => {
    for (const [interval, tasks] of TaskScheduler.tasks) {
        if (system.currentTick % interval !== 0) continue

        for (const task of tasks) {
            try {
                task.callback()
            } catch (e) {
                console.error(`[TaskScheduler] Task ${task.id} failed:`, e)
            }
        }
    }
})

export { TaskScheduler }