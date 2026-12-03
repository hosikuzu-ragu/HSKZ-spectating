import { GameMode, world } from "@minecraft/server";
import type { Player } from "@minecraft/server";
import { ActionFormData } from "@minecraft/server-ui";
import { exclusionTagList } from "./config.ts";
import { SpectatingManager } from "./manager.ts";

export const spectatingForm = async (player: Player): Promise<void> => {
    const form = new ActionFormData()
        .title("spectating")
        .button("観戦状態を解除する");

    const playersButton: Player[] = [];
    const setPlayersToButton = (p: Player) => {
        if (p === player) return;
        form.button(p.name);
        playersButton.push(p);
    };
    if (exclusionTagList.some((tag) => player.hasTag(tag))) {
        world.getPlayers({ excludeGameModes: [GameMode.Spectator] }).forEach(setPlayersToButton);
    } else {
        world.getPlayers({ excludeGameModes: [GameMode.Spectator], excludeTags: exclusionTagList }).forEach(setPlayersToButton);
    }

    const res = await form.show(player);
    if (res.selection !== undefined) {
        if (res.selection === 0) {
            SpectatingManager.setSpectatingState(player);
            return;
        }
        SpectatingManager.setSpectatingState(player, playersButton[res.selection - 1]);
    }
};
