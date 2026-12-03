import { GameMode } from "@minecraft/server";
import { eventManager } from "@hosikuzu/shared/core/EventManager/stable";
import { exclusionTagList } from "./config.ts";
import { SpectatingManager } from "./manager.ts";

eventManager.worldAfterEvent.on("playerGameModeChange", (ev) => {
    if (exclusionTagList.some((tag) => ev.player.hasTag(tag))) return;
    if (
        ev.fromGameMode === GameMode.Spectator &&
        ev.fromGameMode !== ev.toGameMode
    ) {
        SpectatingManager.setSpectatingState(ev.player);
        ev.player.setGameMode(ev.toGameMode);
    }
});
