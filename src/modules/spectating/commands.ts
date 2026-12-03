import { CommandPermissionLevel, CustomCommandStatus, GameMode, Player, system } from "@minecraft/server";
import { CustomCommandBuilder } from "../../core/CustomCommandManager/main.ts";
import { exclusionTagList } from "./config.ts";
import { spectatingForm } from "./form.ts";
import { SpectatingManager } from "./manager.ts";

new CustomCommandBuilder()
    .details({
        name: "setspectating",
        description: "spectating",
        permissionLevel: CommandPermissionLevel.Any,
    })
    .playerSelector("player", true)
    .handler((origin, selectedPlayers) => {
        if (!(origin.sourceEntity instanceof Player)) {
            return { message: "this can only be called by the player", status: CustomCommandStatus.Failure };
        }
        const player = origin.sourceEntity;
        if (selectedPlayers === undefined) {
            system.run(() => {
                SpectatingManager.setSpectatingState(player);
            });
            return { status: CustomCommandStatus.Success };
        }
        if (selectedPlayers && selectedPlayers[0] instanceof Player) {
            const targetPlayer = selectedPlayers[0];
            if (
                (!exclusionTagList.some((tag) => player.hasTag(tag)) &&
                    player.getGameMode() !== GameMode.Spectator) ||
                exclusionTagList.some((tag) => targetPlayer.hasTag(tag))
            ) {
                return { message: "you are not privileged", status: CustomCommandStatus.Failure };
            }
            if (player === targetPlayer) {
                return { message: "the target is oneself", status: CustomCommandStatus.Failure };
            }
            system.run(() => {
                SpectatingManager.setSpectatingState(player, targetPlayer);
            });
            return { status: CustomCommandStatus.Success };
        }
    })
    .register();

new CustomCommandBuilder()
    .details({
        name: "spectating",
        description: "spectating",
        permissionLevel: CommandPermissionLevel.Any,
    })
    .handler((origin) => {
        if (!(origin.sourceEntity instanceof Player)) {
            return { message: "this can only be called by the player", status: CustomCommandStatus.Failure };
        }
        const player = origin.sourceEntity;
        if (
            !exclusionTagList.some((tag) => player.hasTag(tag)) &&
            player.getGameMode() !== GameMode.Spectator
        ) {
            return { message: "you are not privileged", status: CustomCommandStatus.Failure };
        }
        system.run(() => {
            spectatingForm(player);
        });
    })
    .register();
