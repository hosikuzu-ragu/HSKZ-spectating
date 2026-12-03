import { system } from "@minecraft/server";

interface Task {
    id: number;
    callback: () => void;
}

let nextId = 0;

class TaskScheduler {
    static tasks: Map<number, Task[]> = new Map();

    /**
     * タスクを登録する
     * @param callback
     * @param interval tick間隔
     * @returns タスクID
     */
    static register(callback: () => void, interval = 1): number {
        const task: Task = {
            id: ++nextId,
            callback,
        };

        if (!TaskScheduler.tasks.has(interval)) {
            TaskScheduler.tasks.set(interval, []);
        }

        TaskScheduler.tasks.get(interval)?.push(task);

        return nextId;
    }

    /**
     * タスクを削除する
     */
    static delete(id: number): void {
        for (const list of TaskScheduler.tasks.values()) {
            const index = list.findIndex((t) => t.id === id);

            if (index !== -1) {
                list.splice(index, 1);
                return;
            }
        }
    }
}

system.runInterval(() => {
    for (const [interval, tasks] of TaskScheduler.tasks) {
        if (system.currentTick % interval !== 0) continue;

        for (const task of tasks) {
            try {
                task.callback();
            } catch (e) {
                console.error(`[TaskScheduler] Task ${task.id} failed:`, e);
            }
        }
    }
});

export { TaskScheduler };
