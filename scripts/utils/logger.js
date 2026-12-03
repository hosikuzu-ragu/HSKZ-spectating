// @ts-check


const LOG_PREFIX = 'hkSpec'

export const Logger = {
    /** @param {...unknown} args */
    info: (...args) => {
        console.log(LOG_PREFIX, ...args)
    },
    /** @param {...unknown} args */
    warn: (...args) => {
        console.warn(LOG_PREFIX, ...args)
    },
    /** @param {...unknown} args */
    error: (...args) => {
        console.error(LOG_PREFIX, ...args)
    },
}

/**
 * ゲーム内メッセージを構築する
 * @param {string} content
 * @param {string} [sender="SYSTEM"]
 * @returns {string}
 */
export const messageBuilder = (content, sender = "SYSTEM") => {
    return `§e${sender} §f| §r${content}`
}