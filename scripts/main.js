// node_modules/@hosikuzu/shared/src/core/CustomCommandManager/config.ts
var CustomCommandConfig = {
  // pack 側が setCustomCommandNameSpace() で設定するまで空。
  // 未設定のままコマンドを組み立てると名前が ":コマンド名" になってしまうので、
  // パックのエントリ冒頭で必ず設定すること。
  NAME_SPACE: "",
  defaultSettings: {
    cheatsRequired: true
  }
};
function setCustomCommandNameSpace(nameSpace) {
  CustomCommandConfig.NAME_SPACE = nameSpace;
}

// node_modules/@hosikuzu/shared/src/core/CustomCommandManager/main.ts
import {
  CustomCommandParamType,
  CustomCommandStatus,
  system
} from "@minecraft/server";
var config = CustomCommandConfig;
var CustomCommandLoaders = [];
system.beforeEvents.startup.subscribe((ev) => {
  for (const loader of CustomCommandLoaders) {
    loader(ev);
  }
});
var CustomCommandBuilder = class {
  static success(message) {
    return { message, status: CustomCommandStatus.Success };
  }
  static failure(message) {
    return { message, status: CustomCommandStatus.Failure };
  }
  name;
  description;
  permissionLevel;
  cheatsRequired;
  #mandatoryParameters;
  #optionalParameters;
  #CCenums;
  #handler;
  constructor() {
    this.name = void 0;
    this.description = void 0;
    this.permissionLevel = void 0;
    this.cheatsRequired = config.defaultSettings.cheatsRequired;
    this.#mandatoryParameters = [];
    this.#optionalParameters = [];
    this.#CCenums = [];
    this.#handler = null;
  }
  /**
   * Prepends the namespace to a given name and converts it to lower case.
   */
  #getNamespacedName(name) {
    return `${config.NAME_SPACE}:${name.toLowerCase()}`;
  }
  /**
   * Adds a command parameter, ensuring that mandatory parameters are not added after optional ones.
   */
  #addParameter(customCommandParameter, isOptional) {
    if (isOptional) {
      this.#optionalParameters.push(customCommandParameter);
      return;
    }
    if (this.#optionalParameters.length > 0) {
      throw new Error(
        "You cannot add a mandatory parameter after adding an optional parameter."
      );
    }
    this.#mandatoryParameters.push(customCommandParameter);
  }
  /**
   * Creates a parameter object and adds it to the command.
   */
  #createAndAddParameter(name, type, isOptional) {
    this.#addParameter(
      {
        name: this.#getNamespacedName(name),
        type
      },
      isOptional
    );
  }
  /** @deprecated */
  details(customCommandDetails) {
    this.name = this.#getNamespacedName(customCommandDetails.name);
    this.description = customCommandDetails.description;
    this.permissionLevel = customCommandDetails.permissionLevel;
    if (customCommandDetails.cheatsRequired !== void 0)
      this.cheatsRequired = customCommandDetails.cheatsRequired;
    return this;
  }
  setName(name) {
    this.name = this.#getNamespacedName(name);
    return this;
  }
  setDescription(contents) {
    this.description = contents;
    return this;
  }
  setPermissionLevel(permissionLevel) {
    this.permissionLevel = permissionLevel;
    return this;
  }
  setCheatsRequired(cheatsRequired) {
    this.cheatsRequired = cheatsRequired;
  }
  // ------parameters------
  blockType(name, isOptional = false) {
    this.#createAndAddParameter(
      name,
      CustomCommandParamType.BlockType,
      isOptional
    );
    return this;
  }
  boolean(name, isOptional = false) {
    this.#createAndAddParameter(
      name,
      CustomCommandParamType.Boolean,
      isOptional
    );
    return this;
  }
  entitySelector(name, isOptional = false) {
    this.#createAndAddParameter(
      name,
      CustomCommandParamType.EntitySelector,
      isOptional
    );
    return this;
  }
  entityType(name, isOptional = false) {
    this.#createAndAddParameter(
      name,
      CustomCommandParamType.EntityType,
      isOptional
    );
    return this;
  }
  enum(name, values, isOptional = false) {
    const namespacedName = this.#getNamespacedName(name);
    this.#addParameter(
      {
        name: namespacedName,
        type: CustomCommandParamType.Enum
      },
      isOptional
    );
    this.#CCenums.push({
      name: namespacedName,
      values
    });
    return this;
  }
  float(name, isOptional = false) {
    this.#createAndAddParameter(name, CustomCommandParamType.Float, isOptional);
    return this;
  }
  integer(name, isOptional = false) {
    this.#createAndAddParameter(
      name,
      CustomCommandParamType.Integer,
      isOptional
    );
    return this;
  }
  itemtype(name, isOptional = false) {
    this.#createAndAddParameter(
      name,
      CustomCommandParamType.ItemType,
      isOptional
    );
    return this;
  }
  location(name, isOptional = false) {
    this.#createAndAddParameter(
      name,
      CustomCommandParamType.Location,
      isOptional
    );
    return this;
  }
  playerSelector(name, isOptional = false) {
    this.#createAndAddParameter(
      name,
      CustomCommandParamType.PlayerSelector,
      isOptional
    );
    return this;
  }
  string(name, isOptional = false) {
    this.#createAndAddParameter(
      name,
      CustomCommandParamType.String,
      isOptional
    );
    return this;
  }
  // ------handler------
  handler(handler) {
    this.#handler = handler;
    return this;
  }
  register() {
    const loader = (ev) => {
      const customCommandRegistry = ev.customCommandRegistry;
      for (const CCenum of this.#CCenums) {
        customCommandRegistry.registerEnum(CCenum.name, CCenum.values);
      }
      if (this.name !== void 0 && this.description !== void 0 && this.permissionLevel !== void 0) {
        const customCommand = {
          name: this.name,
          description: this.description,
          permissionLevel: this.permissionLevel,
          cheatsRequired: this.cheatsRequired,
          mandatoryParameters: this.#mandatoryParameters,
          optionalParameters: this.#optionalParameters
        };
        if (this.#handler) {
          customCommandRegistry.registerCommand(customCommand, this.#handler);
        } else {
          throw new Error("The handler is undefined.");
        }
      } else {
        throw new Error(
          `The parameters name, description, or permissionLevel is missing.
name:${this.name}, description:${this.description}, permissionLevel:${this.permissionLevel}`
        );
      }
    };
    CustomCommandLoaders.push(loader);
  }
};

// node_modules/@hosikuzu/shared/src/core/CustomCommandManager/manager.ts
import {
  CustomCommandParamType as CustomCommandParamType2,
  CustomCommandStatus as CustomCommandStatus2,
  system as system2
} from "@minecraft/server";
var CustomCommandLoaders2 = [];
system2.beforeEvents.startup.subscribe((ev) => {
  for (const loader of CustomCommandLoaders2) {
    loader(ev);
  }
});

// src/setup.ts
setCustomCommandNameSpace("hkspectating");

// src/modules/notifications/main.ts
import { world as world2 } from "@minecraft/server";

// node_modules/@hosikuzu/shared/src/core/EventManager/EventRegistry.ts
var EventRegistry = class {
  constructor(signals) {
    this.signals = signals;
  }
  signals;
  id = 0;
  events = /* @__PURE__ */ new Map();
  /** 本物のAPIに渡したコールバックを保持（unsubscribe用） */
  subscriptions = /* @__PURE__ */ new Map();
  on(eventName, callback, options = {}) {
    const handler = {
      id: ++this.id,
      priority: options.priority ?? 0,
      callback
    };
    let list = this.events.get(eventName);
    if (!list) {
      list = [];
      this.events.set(eventName, list);
    }
    list.push(handler);
    list.sort((a, b) => b.priority - a.priority);
    if (!this.subscriptions.has(eventName)) {
      const signal = this.signals[eventName];
      if (signal) {
        const wrapperCallback = (event) => this.emit(eventName, event);
        signal.subscribe(wrapperCallback);
        this.subscriptions.set(eventName, wrapperCallback);
      } else {
        console.error(`${String(eventName)} is undefined`);
      }
    }
    return handler.id;
  }
  emit(eventName, event) {
    const list = this.events.get(eventName);
    if (!list) return;
    for (const handler of [...list]) {
      try {
        handler.callback(event);
      } catch (e) {
        console.error(e);
      }
    }
  }
  off(handlerId) {
    for (const [eventName, list] of this.events.entries()) {
      const index = list.findIndex((h) => h.id === handlerId);
      if (index !== -1) {
        list.splice(index, 1);
        if (list.length === 0) {
          this.events.delete(eventName);
          const wrapperCallback = this.subscriptions.get(eventName);
          const signal = this.signals[eventName];
          if (signal && wrapperCallback) {
            signal.unsubscribe(wrapperCallback);
          }
          this.subscriptions.delete(eventName);
        }
        return;
      }
    }
  }
};

// node_modules/@hosikuzu/shared/src/core/EventManager/factory.ts
function createEventManager(signals) {
  return {
    worldBeforeEvent: new EventRegistry(signals.worldBefore),
    worldAfterEvent: new EventRegistry(signals.worldAfter),
    systemBeforeEvent: new EventRegistry(signals.systemBefore),
    systemAfterEvent: new EventRegistry(signals.systemAfter)
  };
}

// node_modules/@hosikuzu/shared/src/core/EventManager/generated/stable-2.10.0/signals.ts
import { system as system3, world } from "@minecraft/server";
var WorldBeforeEventSignals = {
  effectAdd: world.beforeEvents.effectAdd,
  entityHeal: world.beforeEvents.entityHeal,
  entityHurt: world.beforeEvents.entityHurt,
  entityItemPickup: world.beforeEvents.entityItemPickup,
  entityRemove: world.beforeEvents.entityRemove,
  entityTamed: world.beforeEvents.entityTamed,
  explosion: world.beforeEvents.explosion,
  itemUse: world.beforeEvents.itemUse,
  playerBreakBlock: world.beforeEvents.playerBreakBlock,
  playerGameModeChange: world.beforeEvents.playerGameModeChange,
  playerInteractWithBlock: world.beforeEvents.playerInteractWithBlock,
  playerInteractWithEntity: world.beforeEvents.playerInteractWithEntity,
  playerLeave: world.beforeEvents.playerLeave,
  weatherChange: world.beforeEvents.weatherChange
};
var WorldAfterEventSignals = {
  blockContainerClosed: world.afterEvents.blockContainerClosed,
  blockContainerOpened: world.afterEvents.blockContainerOpened,
  blockExplode: world.afterEvents.blockExplode,
  buttonPush: world.afterEvents.buttonPush,
  dataDrivenEntityTrigger: world.afterEvents.dataDrivenEntityTrigger,
  effectAdd: world.afterEvents.effectAdd,
  entityContainerClosed: world.afterEvents.entityContainerClosed,
  entityContainerOpened: world.afterEvents.entityContainerOpened,
  entityDie: world.afterEvents.entityDie,
  entityHeal: world.afterEvents.entityHeal,
  entityHealthChanged: world.afterEvents.entityHealthChanged,
  entityHitBlock: world.afterEvents.entityHitBlock,
  entityHitEntity: world.afterEvents.entityHitEntity,
  entityHurt: world.afterEvents.entityHurt,
  entityItemDrop: world.afterEvents.entityItemDrop,
  entityItemPickup: world.afterEvents.entityItemPickup,
  entityLoad: world.afterEvents.entityLoad,
  entityRemove: world.afterEvents.entityRemove,
  entitySpawn: world.afterEvents.entitySpawn,
  entityStartSneaking: world.afterEvents.entityStartSneaking,
  entityStopSneaking: world.afterEvents.entityStopSneaking,
  entityTamed: world.afterEvents.entityTamed,
  entityUpgrade: world.afterEvents.entityUpgrade,
  explosion: world.afterEvents.explosion,
  gameRuleChange: world.afterEvents.gameRuleChange,
  itemCompleteUse: world.afterEvents.itemCompleteUse,
  itemReleaseUse: world.afterEvents.itemReleaseUse,
  itemStartUse: world.afterEvents.itemStartUse,
  itemStartUseOn: world.afterEvents.itemStartUseOn,
  itemStopUse: world.afterEvents.itemStopUse,
  itemStopUseOn: world.afterEvents.itemStopUseOn,
  itemUse: world.afterEvents.itemUse,
  leverAction: world.afterEvents.leverAction,
  pistonActivate: world.afterEvents.pistonActivate,
  playerBreakBlock: world.afterEvents.playerBreakBlock,
  playerButtonInput: world.afterEvents.playerButtonInput,
  playerCancelBreakingBlock: world.afterEvents.playerCancelBreakingBlock,
  playerDimensionChange: world.afterEvents.playerDimensionChange,
  playerEmote: world.afterEvents.playerEmote,
  playerGameModeChange: world.afterEvents.playerGameModeChange,
  playerHotbarSelectedSlotChange: world.afterEvents.playerHotbarSelectedSlotChange,
  playerInputModeChange: world.afterEvents.playerInputModeChange,
  playerInputPermissionCategoryChange: world.afterEvents.playerInputPermissionCategoryChange,
  playerInteractWithBlock: world.afterEvents.playerInteractWithBlock,
  playerInteractWithEntity: world.afterEvents.playerInteractWithEntity,
  playerInventoryItemChange: world.afterEvents.playerInventoryItemChange,
  playerJoin: world.afterEvents.playerJoin,
  playerLeave: world.afterEvents.playerLeave,
  playerPlaceBlock: world.afterEvents.playerPlaceBlock,
  playerSpawn: world.afterEvents.playerSpawn,
  playerStartBreakingBlock: world.afterEvents.playerStartBreakingBlock,
  playerSwingStart: world.afterEvents.playerSwingStart,
  pressurePlatePop: world.afterEvents.pressurePlatePop,
  pressurePlatePush: world.afterEvents.pressurePlatePush,
  projectileHitBlock: world.afterEvents.projectileHitBlock,
  projectileHitEntity: world.afterEvents.projectileHitEntity,
  soundCompleted: world.afterEvents.soundCompleted,
  targetBlockHit: world.afterEvents.targetBlockHit,
  tripWireTrip: world.afterEvents.tripWireTrip,
  weatherChange: world.afterEvents.weatherChange,
  worldLoad: world.afterEvents.worldLoad
};
var SystemBeforeEventSignals = {
  shutdown: system3.beforeEvents.shutdown,
  startup: system3.beforeEvents.startup
};
var SystemAfterEventSignals = {
  scriptEventReceive: system3.afterEvents.scriptEventReceive
};
var EventSignals = {
  WorldBeforeEventSignals,
  WorldAfterEventSignals,
  SystemBeforeEventSignals,
  SystemAfterEventSignals
};

// node_modules/@hosikuzu/shared/src/core/EventManager/stable.ts
var eventManager = createEventManager({
  worldBefore: EventSignals.WorldBeforeEventSignals,
  worldAfter: EventSignals.WorldAfterEventSignals,
  systemBefore: EventSignals.SystemBeforeEventSignals,
  systemAfter: EventSignals.SystemAfterEventSignals
});

// src/utils/logger.ts
var messageBuilder = (content, sender = "SYSTEM") => {
  return `\xA7e${sender} \xA7f| \xA7r${content}`;
};

// src/modules/notifications/main.ts
var loadMessage = messageBuilder("loaded HKSpec");
console.log(loadMessage);
eventManager.worldAfterEvent.on("worldLoad", () => {
  world2.sendMessage(loadMessage);
});

// src/modules/spectating/commands.ts
import { CommandPermissionLevel, CustomCommandStatus as CustomCommandStatus3, GameMode as GameMode3, Player, system as system5 } from "@minecraft/server";

// src/modules/spectating/config.ts
var exclusionTagList = [
  "except"
];

// src/modules/spectating/form.ts
import { GameMode as GameMode2, world as world3 } from "@minecraft/server";
import { ActionFormData } from "@minecraft/server-ui";

// src/modules/spectating/manager.ts
import { GameMode, InputPermissionCategory, system as system4 } from "@minecraft/server";
var spectatingMap = /* @__PURE__ */ new WeakMap();
var SpectatingManager = class {
  static setSpectatingState(player, target, options = {}) {
    if (target) {
      const prevState = spectatingMap.get(player);
      spectatingMap.set(player, {
        target,
        zoom: options.zoom ?? (prevState ? prevState.zoom : 5),
        previousGameMode: options.previousGameMode ?? (prevState ? prevState.previousGameMode : player.getGameMode())
      });
      player.setGameMode(GameMode.Spectator);
      player.inputPermissions.setPermissionCategory(InputPermissionCategory.Movement, false);
      player.sendMessage(`\xA77${target.name}\u306B\u8996\u70B9\u3092\u56FA\u5B9A\u3057\u307E\u3057\u305F`);
    } else {
      const state = spectatingMap.get(player);
      spectatingMap.delete(player);
      system4.run(() => {
        player.camera.clear();
      });
      player.inputPermissions.setPermissionCategory(InputPermissionCategory.Movement, true);
      if (state) player.setGameMode(state.previousGameMode);
      if (!state) return;
      player.sendMessage(`\xA77\u8996\u70B9\u306E\u56FA\u5B9A\u3092\u89E3\u9664\u3057\u307E\u3057\u305F`);
    }
  }
  static getSpectatingState(player) {
    return spectatingMap.get(player);
  }
};

// src/modules/spectating/form.ts
var spectatingForm = async (player) => {
  const form = new ActionFormData().title("spectating").button("\u89B3\u6226\u72B6\u614B\u3092\u89E3\u9664\u3059\u308B");
  const playersButton = [];
  const setPlayersToButton = (p) => {
    if (p === player) return;
    form.button(p.name);
    playersButton.push(p);
  };
  if (exclusionTagList.some((tag) => player.hasTag(tag))) {
    world3.getPlayers({ excludeGameModes: [GameMode2.Spectator] }).forEach(setPlayersToButton);
  } else {
    world3.getPlayers({ excludeGameModes: [GameMode2.Spectator], excludeTags: exclusionTagList }).forEach(setPlayersToButton);
  }
  const res = await form.show(player);
  if (res.selection !== void 0) {
    if (res.selection === 0) {
      SpectatingManager.setSpectatingState(player);
      return;
    }
    SpectatingManager.setSpectatingState(player, playersButton[res.selection - 1]);
  }
};

// src/modules/spectating/commands.ts
new CustomCommandBuilder().setName("setspectating").setDescription("spectating").setPermissionLevel(CommandPermissionLevel.Any).playerSelector("player", true).handler((origin, selectedPlayers) => {
  if (!(origin.sourceEntity instanceof Player)) {
    return { message: "this can only be called by the player", status: CustomCommandStatus3.Failure };
  }
  const player = origin.sourceEntity;
  if (selectedPlayers === void 0) {
    system5.run(() => {
      SpectatingManager.setSpectatingState(player);
    });
    return { status: CustomCommandStatus3.Success };
  }
  if (selectedPlayers && selectedPlayers[0] instanceof Player) {
    const targetPlayer = selectedPlayers[0];
    if (!exclusionTagList.some((tag) => player.hasTag(tag)) && player.getGameMode() !== GameMode3.Spectator || exclusionTagList.some((tag) => targetPlayer.hasTag(tag))) {
      return { message: "you are not privileged", status: CustomCommandStatus3.Failure };
    }
    if (player === targetPlayer) {
      return { message: "the target is oneself", status: CustomCommandStatus3.Failure };
    }
    system5.run(() => {
      SpectatingManager.setSpectatingState(player, targetPlayer);
    });
    return { status: CustomCommandStatus3.Success };
  }
}).register();
new CustomCommandBuilder().setName("spectating").setDescription("spectating").setPermissionLevel(CommandPermissionLevel.Any).handler((origin) => {
  if (!(origin.sourceEntity instanceof Player)) {
    return { message: "this can only be called by the player", status: CustomCommandStatus3.Failure };
  }
  const player = origin.sourceEntity;
  if (!exclusionTagList.some((tag) => player.hasTag(tag)) && player.getGameMode() !== GameMode3.Spectator) {
    return { message: "you are not privileged", status: CustomCommandStatus3.Failure };
  }
  system5.run(() => {
    spectatingForm(player);
  });
}).register();

// src/modules/spectating/eventhandler.ts
import { GameMode as GameMode4 } from "@minecraft/server";
eventManager.worldAfterEvent.on("playerGameModeChange", (ev) => {
  if (exclusionTagList.some((tag) => ev.player.hasTag(tag))) return;
  if (ev.fromGameMode === GameMode4.Spectator && ev.fromGameMode !== ev.toGameMode) {
    SpectatingManager.setSpectatingState(ev.player);
    ev.player.setGameMode(ev.toGameMode);
  }
});

// src/modules/spectating/loop.ts
import { ButtonState, EasingType, GameMode as GameMode5, InputButton, world as world4 } from "@minecraft/server";

// src/core/Scheduler/main.ts
import { system as system6 } from "@minecraft/server";
var nextId = 0;
var TaskScheduler = class _TaskScheduler {
  static tasks = /* @__PURE__ */ new Map();
  /**
   * タスクを登録する
   * @param callback
   * @param interval tick間隔
   * @returns タスクID
   */
  static register(callback, interval = 1) {
    const task = {
      id: ++nextId,
      callback
    };
    if (!_TaskScheduler.tasks.has(interval)) {
      _TaskScheduler.tasks.set(interval, []);
    }
    _TaskScheduler.tasks.get(interval)?.push(task);
    return nextId;
  }
  /**
   * タスクを削除する
   */
  static delete(id) {
    for (const list of _TaskScheduler.tasks.values()) {
      const index = list.findIndex((t) => t.id === id);
      if (index !== -1) {
        list.splice(index, 1);
        return;
      }
    }
  }
};
system6.runInterval(() => {
  for (const [interval, tasks] of TaskScheduler.tasks) {
    if (system6.currentTick % interval !== 0) continue;
    for (const task of tasks) {
      try {
        task.callback();
      } catch (e) {
        console.error(`[TaskScheduler] Task ${task.id} failed:`, e);
      }
    }
  }
});

// src/utils/math/_Utils.ts
var _Utils = class {
  static radToDig(rad) {
    return rad * 180 / Math.PI;
  }
  static digToRad(dig) {
    return dig * Math.PI / 180;
  }
  static clamp(value, min, max) {
    if (min > max) throw new Error("clamp: min must be <= max");
    return value < min ? min : value > max ? max : value;
  }
};
var _Math_Utils = _Utils;

// src/utils/math/vec3utils.ts
var warnPrefix = "HKlibs.Math.Vector3.";
var _Vector3 = class {
  static NEGATIVE_ONE = { x: -1, y: -1, z: -1 };
  static ZERO = { x: 0, y: 0, z: 0 };
  static ONE = { x: 1, y: 1, z: 1 };
  static WEST = { x: -1, y: 0, z: 0 };
  static EAST = { x: 1, y: 0, z: 0 };
  static NORTH = { x: 0, y: 0, z: 1 };
  static SOUTH = { x: 0, y: 0, z: -1 };
  static UP = { x: 0, y: 1, z: 0 };
  static DOWN = { x: 0, y: -1, z: 0 };
  static LEFT = { x: -1, y: 0, z: 0 };
  static RIGHT = { x: 1, y: 0, z: 0 };
  static FORWARD = { x: 0, y: 0, z: 1 };
  static BACK = { x: 0, y: 0, z: -1 };
  static #_Infinity = { x: Infinity, y: Infinity, z: Infinity };
  static create(x, y, z) {
    return { x, y, z };
  }
  static convertToVector2(v) {
    return { x: v.x, y: v.y };
  }
  static convertToVectorXZ(v) {
    return { x: v.x, z: v.z };
  }
  static equals(v1, v2) {
    return v1.x === v2.x && v1.y === v2.y && v1.z === v2.z;
  }
  // === calculation ===
  static add(v1, v2) {
    return { x: v1.x + v2.x, y: v1.y + v2.y, z: v1.z + v2.z };
  }
  static sub(v1, v2) {
    return { x: v1.x - v2.x, y: v1.y - v2.y, z: v1.z - v2.z };
  }
  static inverse(v) {
    return { x: -v.x, y: -v.y, z: -v.z };
  }
  static normalize(v) {
    const length = this.length(v);
    return { x: v.x / length, y: v.y / length, z: v.z / length };
  }
  static lengthSquared(v) {
    return v.x ** 2 + v.y ** 2 + v.z ** 2;
  }
  static length(v) {
    return Math.sqrt(this.lengthSquared(v));
  }
  static distanceSquared(v1, v2) {
    return this.lengthSquared(this.sub(v1, v2));
  }
  static distance(v1, v2) {
    return this.length(this.sub(v1, v2));
  }
  /** @returns radian */
  static angle(v1, v2) {
    const denominator = Math.sqrt(this.lengthSquared(v1) * this.lengthSquared(v2));
    if (denominator === 0) {
      console.warn(warnPrefix + "angle: zero length vectors - returning infinity");
      return Infinity;
    }
    return Math.acos(_Math_Utils.clamp(this.dot(v1, v2) / denominator, -1, 1));
  }
  static rotateX(v, rad) {
    const c = Math.cos(rad), s = Math.sin(rad);
    return { x: v.x, y: v.y * c - v.z * s, z: v.y * s + v.z * c };
  }
  static rotateY(v, rad) {
    const c = Math.cos(rad), s = Math.sin(rad);
    return { x: v.x * c + v.z * s, y: v.y, z: -v.x * s + v.z * c };
  }
  static rotateZ(v, rad) {
    const c = Math.cos(rad), s = Math.sin(rad);
    return { x: v.x * c - v.y * s, y: v.x * s + v.y * c, z: v.z };
  }
  static dot(v1, v2) {
    return v1.x * v2.x + v1.y * v2.y + v1.x * v2.z;
  }
  static cross(v1, v2) {
    return {
      x: v1.y * v2.z - v1.z * v2.y,
      y: v1.z * v2.x - v1.x * v2.z,
      z: v1.x * v2.y - v1.y * v2.x
    };
  }
  // === scalar ===
  static addScalar(v, s) {
    return { x: v.x + s, y: v.y + s, z: v.z + s };
  }
  static subScalar(v, s) {
    return { x: v.x - s, y: v.y - s, z: v.z - s };
  }
  static multiplyScalar(v, s) {
    return { x: v.x * s, y: v.y * s, z: v.z * s };
  }
  static divideScalar(v, s) {
    if (s === 0) {
      console.warn(warnPrefix + "divideScalar: division by zero - returning infinite components");
      return this.#_Infinity;
    }
    const inv = 1 / s;
    return { x: v.x * inv, y: v.y * inv, z: v.z * inv };
  }
};
var vec3utils = _Vector3;

// src/modules/spectating/loop.ts
TaskScheduler.register(() => {
  world4.getPlayers({ gameMode: GameMode5.Spectator }).forEach((p) => {
    const state = SpectatingManager.getSpectatingState(p);
    if (!state) return;
    if (!state.target.isValid) {
      SpectatingManager.setSpectatingState(p);
      p.sendMessage("\xA7e\u30D7\u30EC\u30A4\u30E4\u30FC\u304C\u9000\u51FA\u3057\u305F\u305F\u3081\u8996\u70B9\u306E\u56FA\u5B9A\u3092\u89E3\u9664\u3057\u307E\u3057\u305F");
      return;
    }
    const target = state.target;
    const center = target.getHeadLocation();
    const viewDirection = p.getViewDirection();
    const delta = vec3utils.multiplyScalar(viewDirection, -1 * state.zoom);
    p.camera.setCamera("minecraft:free", {
      location: vec3utils.add(center, delta),
      rotation: p.getRotation(),
      easeOptions: {
        easeTime: 0.1,
        easeType: EasingType.Linear
      }
    });
    if (p.inputInfo.getButtonState(InputButton.Sneak) === ButtonState.Pressed) {
      state.zoom += 0.1;
    }
    if (p.inputInfo.getButtonState(InputButton.Jump) === ButtonState.Pressed) {
      state.zoom -= 0.1;
    }
  });
});
