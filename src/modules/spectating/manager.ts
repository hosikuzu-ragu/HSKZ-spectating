import { GameMode, InputPermissionCategory, system } from "@minecraft/server";
import type { Player } from "@minecraft/server";

interface SpectatingState {
    target: Player;
    zoom: number;
    previousGameMode: GameMode;
}

const spectatingMap = new WeakMap<Player, SpectatingState>();

export class SpectatingManager {
    static setSpectatingState(
        player: Player,
        target?: Player,
        options: { zoom?: number; previousGameMode?: GameMode } = {},
    ): void {
        if (target) {
            const prevState = spectatingMap.get(player);
            spectatingMap.set(player, {
                target: target,
                zoom: options.zoom ?? (prevState ? prevState.zoom : 5.0),
                previousGameMode:
                    options.previousGameMode ??
                    (prevState ? prevState.previousGameMode : player.getGameMode()),
            });
            player.setGameMode(GameMode.Spectator);
            player.inputPermissions.setPermissionCategory(InputPermissionCategory.Movement, false);
            player.sendMessage(`§7${target.name}に視点を固定しました`);
        } else {
            const state = spectatingMap.get(player);
            spectatingMap.delete(player);
            system.run(() => {
                player.camera.clear();
            });
            player.inputPermissions.setPermissionCategory(InputPermissionCategory.Movement, true);
            if (state) player.setGameMode(state.previousGameMode);
            if (!state) return;
            player.sendMessage(`§7視点の固定を解除しました`);
        }
    }

    static getSpectatingState(player: Player): SpectatingState | undefined {
        return spectatingMap.get(player);
    }
}
