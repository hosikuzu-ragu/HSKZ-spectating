/**
 * this is CustomCommandBuilder For minecraft bedrock scriptAPI
 * v 1.1.0
 * last modified 20260131
 */

import { CustomCommandParamType, system } from "@minecraft/server";
import type {
    CommandPermissionLevel,
    CustomCommand,
    CustomCommandOrigin,
    CustomCommandParameter,
    CustomCommandResult,
    StartupEvent,
} from "@minecraft/server";
import { CustomCommandConfig } from "./config.ts";
import type { CustomCommandDetails, CustomCommandEnum } from "./types.ts";

const config = CustomCommandConfig;

const CustomCommandNameSpace = config.NameSpace;

type CustomCommandHandler = (
    origin: CustomCommandOrigin,
    ...args: any[]
) => CustomCommandResult | undefined;

const CustomCommandLoaders: ((ev: StartupEvent) => void)[] = [];

system.beforeEvents.startup.subscribe((ev) => {
    for (const loader of CustomCommandLoaders) {
        loader(ev);
    }
});

class CustomCommandBuilder {
    name: string | undefined;
    description: string | undefined;
    permissionLevel: CommandPermissionLevel | undefined;
    cheatsRequired: boolean;

    #mandatoryParameters: CustomCommandParameter[];
    #optionalParameters: CustomCommandParameter[];
    #CCenums: CustomCommandEnum[];
    #handler: CustomCommandHandler | null;

    constructor() {
        this.name = undefined;
        this.description = undefined;
        this.permissionLevel = undefined;
        this.cheatsRequired = config.defaultSettings.cheatsRequired;
        this.#mandatoryParameters = [];
        this.#optionalParameters = [];
        this.#CCenums = [];
        this.#handler = null;
    }

    /**
     * Prepends the namespace to a given name and converts it to lower case.
     */
    #getNamespacedName(name: string): string {
        return `${config.NameSpace}:${name.toLowerCase()}`;
    }

    /**
     * Adds a command parameter, ensuring that mandatory parameters are not added after optional ones.
     */
    #addParameter(customCommandParameter: CustomCommandParameter, isOptional: boolean): void {
        if (isOptional) {
            this.#optionalParameters.push(customCommandParameter);
            return;
        }
        if (this.#optionalParameters.length > 0) {
            throw new Error("You cannot add a mandatory parameter after adding an optional parameter.");
        }
        this.#mandatoryParameters.push(customCommandParameter);
    }

    /**
     * Creates a parameter object and adds it to the command.
     */
    #createAndAddParameter(name: string, type: CustomCommandParamType, isOptional: boolean): void {
        this.#addParameter(
            {
                name: this.#getNamespacedName(name),
                type: type,
            },
            isOptional,
        );
    }

    details(customCommandDetails: CustomCommandDetails): this {
        this.name = this.#getNamespacedName(customCommandDetails.name);
        this.description = customCommandDetails.description;
        this.permissionLevel = customCommandDetails.permissionLevel;

        return this;
    }

    // ------parameters------

    blockType(name: string, isOptional = false): this {
        this.#createAndAddParameter(name, CustomCommandParamType.BlockType, isOptional);
        return this;
    }

    boolean(name: string, isOptional = false): this {
        this.#createAndAddParameter(name, CustomCommandParamType.Boolean, isOptional);
        return this;
    }

    entitySelector(name: string, isOptional = false): this {
        this.#createAndAddParameter(name, CustomCommandParamType.EntitySelector, isOptional);
        return this;
    }

    entityType(name: string, isOptional = false): this {
        this.#createAndAddParameter(name, CustomCommandParamType.EntityType, isOptional);
        return this;
    }

    enum(name: string, values: string[], isOptional = false): this {
        const namespacedName = this.#getNamespacedName(name);
        this.#addParameter(
            {
                name: namespacedName,
                type: CustomCommandParamType.Enum,
            },
            isOptional,
        );

        this.#CCenums.push({
            name: namespacedName,
            values: values,
        });

        return this;
    }

    float(name: string, isOptional = false): this {
        this.#createAndAddParameter(name, CustomCommandParamType.Float, isOptional);
        return this;
    }

    integer(name: string, isOptional = false): this {
        this.#createAndAddParameter(name, CustomCommandParamType.Integer, isOptional);
        return this;
    }

    itemtype(name: string, isOptional = false): this {
        this.#createAndAddParameter(name, CustomCommandParamType.ItemType, isOptional);
        return this;
    }

    location(name: string, isOptional = false): this {
        this.#createAndAddParameter(name, CustomCommandParamType.Location, isOptional);
        return this;
    }

    playerSelector(name: string, isOptional = false): this {
        this.#createAndAddParameter(name, CustomCommandParamType.PlayerSelector, isOptional);
        return this;
    }

    string(name: string, isOptional = false): this {
        this.#createAndAddParameter(name, CustomCommandParamType.String, isOptional);
        return this;
    }

    // ------handler------

    handler(handler: CustomCommandHandler): this {
        this.#handler = handler;
        return this;
    }

    register(): void {
        const loader = (ev: StartupEvent) => {
            const customCommandRegistry = ev.customCommandRegistry;
            for (const CCenum of this.#CCenums) {
                customCommandRegistry.registerEnum(CCenum.name, CCenum.values);
            }
            if (
                this.name !== undefined &&
                this.description !== undefined &&
                this.permissionLevel !== undefined
            ) {
                const customCommand: CustomCommand = {
                    name: this.name,
                    description: this.description,
                    permissionLevel: this.permissionLevel,
                    cheatsRequired: this.cheatsRequired,
                    mandatoryParameters: this.#mandatoryParameters,
                    optionalParameters: this.#optionalParameters,
                };
                if (this.#handler) {
                    customCommandRegistry.registerCommand(customCommand, this.#handler);
                } else {
                    throw new Error("The handler is undefined.");
                }
            } else {
                throw new Error(
                    "The parameters name, description, or permissionLevel is missing.\n" +
                        `name:${this.name}, description:${this.description}, permissionLevel:${this.permissionLevel}`,
                );
            }
        };
        CustomCommandLoaders.push(loader);
    }
}

export { CustomCommandBuilder, CustomCommandNameSpace };
