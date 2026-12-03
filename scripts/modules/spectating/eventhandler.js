// @ts-check

import { GameMode } from "@minecraft/server"
import { eventManager } from "../../core/EventManager/main.js"
import { exclusionTagList } from "./config"
import { SpectatingManager } from "./manager.js"

eventManager.worldAfterEvent.on('playerGameModeChange', ev => {
    if (exclusionTagList.some(tag => ev.player.hasTag(tag))) return
    if (
        ev.fromGameMode === GameMode.Spectator &&
        ev.fromGameMode !== ev.toGameMode
    ) {
        SpectatingManager.setSpectatingState(ev.player)
        ev.player.setGameMode(ev.toGameMode)
    }
})