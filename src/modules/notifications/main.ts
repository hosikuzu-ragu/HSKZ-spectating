import { world } from "@minecraft/server";
import { eventManager } from "@hosikuzu/shared/core/EventManager/stable";
import { messageBuilder } from "../../utils/logger.ts";

const loadMessage = messageBuilder("loaded HKSpec");
console.log(loadMessage);
eventManager.worldAfterEvent.on("worldLoad", () => {
    world.sendMessage(loadMessage);
});
