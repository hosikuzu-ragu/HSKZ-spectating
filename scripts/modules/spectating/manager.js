// @ts-check

import { GameMode, InputPermissionCategory, Player, system } from "@minecraft/server";

/**
 * @typedef {Object} SpectatingState
 * @property {Player} target
 * @property {number} zoom
 * @property {GameMode} previousGameMode
 */

/**
 * @type {WeakMap<Player, SpectatingState>}
 */
const spectatingMap = new WeakMap()
export class SpectatingManager {
    /**
     * @param {Player} player 
     * @param {Player} [target] 
     * @param {{zoom?: number, previousGameMode? : GameMode}} options 
     */
    static setSpectatingState(player, target, options = {}) {
        if (target) {
            const prevState = spectatingMap.get(player)
            spectatingMap.set(player, {
                target: target,
                zoom: options.zoom ?? (prevState ? prevState.zoom : 5.0),
                previousGameMode: options.previousGameMode ?? (prevState ? prevState.previousGameMode : player.getGameMode())
            })
            player.setGameMode(GameMode.Spectator)
            player.inputPermissions.setPermissionCategory(InputPermissionCategory.Movement, false)
            player.sendMessage(`§7${target.name}に視点を固定しました`)
        } else {
            const state = spectatingMap.get(player)
            spectatingMap.delete(player)
            system.run(() => { player.camera.clear() })
            player.inputPermissions.setPermissionCategory(InputPermissionCategory.Movement, true)
            if (state) player.setGameMode(state.previousGameMode)
            if (!state) return
            player.sendMessage(`§7視点の固定を解除しました`)
        }
    }

    /**
     * @param {Player} player 
     * @returns {SpectatingState | undefined}
     */
    static getSpectatingState(player) {
        return spectatingMap.get(player)
    }
}