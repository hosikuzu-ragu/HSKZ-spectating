// @ts-check

import { EventSignals } from "./signals.js"

/**
 * @template {object} T
 */
class EventRegistry {
    id = 0

    /**
     * @param {Record<string, any>} signals
     */
    constructor(signals) {
        this.signals = signals
        /**
         * @type {Map<keyof T, any[]>}
         */
        this.events = new Map()
        /**
         * 本物のAPIに渡したコールバックを保持（unsubscribe用）
         * @type {Map<keyof T, (event: any) => void>}
         */
        this.subscriptions = new Map()
    }

    /**
     * @template {keyof T} K
     * @param {K} eventName 
     * @param {(event : T[K]) => void} callback 
     * @param {{priority?: number}} options 
     */
    on(eventName, callback, options = {}) {
        const handler = {
            id: ++this.id,
            priority: options.priority ?? 0,
            callback
        }

        let list = this.events.get(eventName)

        if (!list) {
            list = []
            this.events.set(eventName, list)
        }

        list.push(handler)
        list.sort((a, b) => b.priority - a.priority)

        // ★ まだ本物のAPIを購読していなければ、このタイミングでsubscribeする
        if (!this.subscriptions.has(eventName)) {
            const signal = this.signals[/** @type {string} */ (eventName)]
            if (signal) {
                const wrapperCallback = (/** @type {T[K]} */ event) => this.emit(eventName, event)
                signal.subscribe(wrapperCallback)
                this.subscriptions.set(eventName, wrapperCallback)
            } else {
                console.error(`${String(eventName)} is undefined`)
            }
        }

        return handler.id
    }

    /**
     * @template {keyof T} K
     * @param {K} eventName 
     * @param {T[K]} event 
     */
    emit(eventName, event) {
        const list = this.events.get(eventName)

        if (!list) return

        // emit実行中にoff()で配列が変わっても安全なようにコピーを回す
        for (const handler of [...list]) {
            try {
                handler.callback(event)
            } catch (e) {
                console.error(e)
            }
        }
    }

    /**
     * @param {number} handlerId
     */
    off(handlerId) {
        for (const [eventName, list] of this.events.entries()) {
            const index = list.findIndex(h => h.id === handlerId)
            if (index !== -1) {
                list.splice(index, 1)

                // ★ 登録数が0になったら、本物のAPIもunsubscribeして負荷をゼロに戻す
                if (list.length === 0) {
                    this.events.delete(eventName)
                    const wrapperCallback = this.subscriptions.get(eventName)
                    const signal = this.signals[/** @type {string} */ (eventName)]
                    if (signal && wrapperCallback) {
                        signal.unsubscribe(wrapperCallback)
                    }
                    this.subscriptions.delete(eventName)
                }
                return
            }
        }
    }
}

/** @type {EventRegistry<import("./types.js").WorldBeforeEventMap>} */
const worldBeforeEvent = new EventRegistry(EventSignals.WorldBeforeEventSignals)

/** @type {EventRegistry<import("./types.js").WorldAfterEventMap>} */
const worldAfterEvent = new EventRegistry(EventSignals.WorldAfterEventSignals)

/** @type {EventRegistry<import("./types.js").SystemBeforeEventMap>} */
const systemBeforeEvent = new EventRegistry(EventSignals.SystemBeforeEventSignals)

/** @type {EventRegistry<import("./types.js").SystemAfterEventMap>} */
const systemAfterEvent = new EventRegistry(EventSignals.SystemAfterEventSignals)

export const eventManager = {
    worldBeforeEvent,
    worldAfterEvent,
    systemBeforeEvent,
    systemAfterEvent
}
