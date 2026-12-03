import type { CommandPermissionLevel } from "@minecraft/server";

export interface CustomCommandDetails {
    name: string;
    description: string;
    permissionLevel: CommandPermissionLevel;
}

export interface CustomCommandEnum {
    name: string;
    values: string[];
}
