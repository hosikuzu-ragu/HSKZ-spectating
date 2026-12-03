import type { Vector2 } from "@minecraft/server";
import { _Math_Utils } from "./_Utils.ts";

const warnPrefix = "HKlibs.Math.Vector2.";

const _Vector2 = class {
    static MINUS_ONE: Vector2 = { x: -1, y: -1 };
    static ZERO: Vector2 = { x: 0, y: 0 };
    static ONE: Vector2 = { x: 1, y: 1 };
    static #_Infinity: Vector2 = { x: Infinity, y: Infinity };

    static create = (x: number, y: number): Vector2 => {
        return { x: x, y: y };
    };

    static equals(v1: Vector2, v2: Vector2): boolean {
        return v1.x === v2.x && v1.y === v2.y;
    }

    // === calculation ===

    static add(v1: Vector2, v2: Vector2): Vector2 {
        return { x: v1.x + v2.x, y: v1.y + v2.y };
    }

    static sub(v1: Vector2, v2: Vector2): Vector2 {
        return { x: v1.x - v2.x, y: v1.y - v2.y };
    }

    static inverse(v: Vector2): Vector2 {
        return { x: -v.x, y: -v.y };
    }

    static normalize(v: Vector2): Vector2 {
        const length = this.length(v);
        return { x: v.x / length, y: v.y / length };
    }

    static lengthSquared(v: Vector2): number {
        return v.x ** 2 + v.y ** 2;
    }

    static length(v: Vector2): number {
        return Math.sqrt(this.lengthSquared(v));
    }

    static distanceSquared(v1: Vector2, v2: Vector2): number {
        return this.lengthSquared(this.sub(v1, v2));
    }

    static distance(v1: Vector2, v2: Vector2): number {
        return this.length(this.sub(v1, v2));
    }

    /** @returns radian */
    static angle(v1: Vector2, v2: Vector2): number {
        const denominator = Math.sqrt(this.lengthSquared(v1) * this.lengthSquared(v2));
        if (denominator === 0) {
            console.warn(warnPrefix + "angle: zero length vectors - returning infinity");
            return Infinity;
        }
        return Math.acos(_Math_Utils.clamp(this.dot(v1, v2) / denominator, -1, 1));
    }

    static dot(v1: Vector2, v2: Vector2): number {
        return v1.x * v2.x + v1.y * v2.y;
    }

    // === scalar ===

    static addScalar(v: Vector2, s: number): Vector2 {
        return { x: v.x + s, y: v.y + s };
    }

    static subScalar(v: Vector2, s: number): Vector2 {
        return { x: v.x - s, y: v.y - s };
    }

    static multiplyScalar(v: Vector2, s: number): Vector2 {
        return { x: v.x * s, y: v.y * s };
    }

    static divideScalar(v: Vector2, s: number): Vector2 {
        if (s === 0) {
            console.warn(warnPrefix + "divideScalar: division by zero — returning infinite components");
            return this.#_Infinity;
        }
        const inv = 1 / s;
        return { x: v.x * inv, y: v.y * inv };
    }
};

export const vec2utils = _Vector2;
