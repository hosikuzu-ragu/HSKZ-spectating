//@ts-check
/**
 * This is a script for updating type definitions and other items.
 * It is not intended for use with the ScriptAPI.
 */
// @ts-ignore
import fs from "fs";

const dtsPath = "C:\\Users\\akihi\\AppData\\Local\\Microsoft\\TypeScript\\6.0\\node_modules\\@minecraft\\server\\index.d.ts";

const text = fs.readFileSync(dtsPath, "utf8");

/**
 * @param {string} className
 */
function extractEvents(className) {
    const match = text.match(
        new RegExp(
            `export class ${className}\\s*{([\\s\\S]*?)^}`,
            "m"
        )
    );

    if (!match) {
        throw new Error(`${className} not found`);
    }

    return [...match[1].matchAll(
        /readonly\s+(\w+)\s*:\s*([^;]+);/g
    )]
        .map(([, name, signal]) => ({
            name,
            signal,
            event: signal.replace(/Signal$/, "")
        }));
}

const eventGroups = {
    WorldBeforeEventMap: extractEvents("WorldBeforeEvents"),
    WorldAfterEventMap: extractEvents("WorldAfterEvents"),
    SystemBeforeEventMap: extractEvents("SystemBeforeEvents"),
    SystemAfterEventMap: extractEvents("SystemAfterEvents"),
};

// -------------------------
// 型生成
// -------------------------

const allEvents = [
    ...eventGroups.WorldBeforeEventMap,
    ...eventGroups.WorldAfterEventMap,
    ...eventGroups.SystemBeforeEventMap,
    ...eventGroups.SystemAfterEventMap,
];

const imports = [
    ...new Set(
        allEvents.map(e => e.event)
    )
].map(e => `    ${e},`).join("\n");

/**
 * @param {string} name
 * @param {any[]} events
 */
function createMap(name, events) {
    return `/**
 * @typedef {Object} ${name}
${events.map(e =>
        ` * @property {${e.event}} ${e.name}`
    ).join("\n")}
 */`;
}

const typesJs = `
// @ts-check
import {
${imports}
} from "@minecraft/server";

${createMap(
    "WorldBeforeEventMap",
    eventGroups.WorldBeforeEventMap
)}

${createMap(
    "WorldAfterEventMap",
    eventGroups.WorldAfterEventMap
)}

${createMap(
    "SystemBeforeEventMap",
    eventGroups.SystemBeforeEventMap
)}

${createMap(
    "SystemAfterEventMap",
    eventGroups.SystemAfterEventMap
)}
`;

fs.writeFileSync(
    "types.js",
    typesJs.trim()
);

// -------------------------
// Signal生成
// -------------------------

/**
 * @param {string} name
 * @param {string} path
 * @param {any[]} events
 */
function createSignals(name, path, events) {
    return `const ${name} = {
${events.map(e =>
        `    ${e.name}: ${path}.${e.name},`
    ).join("\n")}
};`;
}

const signalsJs = `
// @ts-check
import { system, world } from "@minecraft/server";

${createSignals(
    "WorldBeforeEventSignals",
    "world.beforeEvents",
    eventGroups.WorldBeforeEventMap
)}

${createSignals(
    "WorldAfterEventSignals",
    "world.afterEvents",
    eventGroups.WorldAfterEventMap
)}

${createSignals(
    "SystemBeforeEventSignals",
    "system.beforeEvents",
    eventGroups.SystemBeforeEventMap
)}

${createSignals(
    "SystemAfterEventSignals",
    "system.afterEvents",
    eventGroups.SystemAfterEventMap
)}

export const EventSignals = {
    WorldBeforeEventSignals,
    WorldAfterEventSignals,
    SystemBeforeEventSignals,
    SystemAfterEventSignals,
};
`;

fs.writeFileSync(
    "signals.js",
    signalsJs.trim()
);