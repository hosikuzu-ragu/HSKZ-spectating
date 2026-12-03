// @ts-check

import { messageBuilder } from "../../utils/logger.js";
import { eventManager } from "../../core/EventManager/main.js";
import { world } from "@minecraft/server";

const loadMessage = messageBuilder('loaded HKSpec')
console.log(loadMessage)
eventManager.worldAfterEvent.on('worldLoad', () => {
    world.sendMessage(loadMessage)
})