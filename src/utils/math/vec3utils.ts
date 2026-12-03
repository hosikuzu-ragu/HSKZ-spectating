import type { Vector2, Vector3, VectorXZ } from "@minecraft/server";
import { _Math_Utils } from "./_Utils.ts";

const warnPrefix = "HKlibs.Math.Vector3.";

const _Vector3 = class {
    static NEGATIVE_ONE: Vector3 = { x: -1, y: -1, z: -1 };
    static ZERO: Vector3 = { x: 0, y: 0, z: 0 };
    static ONE: Vector3 = { x: 1, y: 1, z: 1 };
    static WEST: Vector3 = { x: -1, y: 0, z: 0 };
    static EAST: Vector3 = { x: 1, y: 0, z: 0 };
    static NORTH: Vector3 = { x: 0, y: 0, z: 1 };
    static SOUTH: Vector3 = { x: 0, y: 0, z: -1 };
    static UP: Vector3 = { x: 0, y: 1, z: 0 };
    static DOWN: Vector3 = { x: 0, y: -1, z: 0 };
    static LEFT: Vector3 = { x: -1, y: 0, z: 0 };
    static RIGHT: Vector3 = { x: 1, y: 0, z: 0 };
    static FORWARD: Vector3 = { x: 0, y: 0, z: 1 };
    static BACK: Vector3 = { x: 0, y: 0, z: -1 };
    static #_Infinity: Vector3 = { x: Infinity, y: Infinity, z: Infinity };

    static create(x: number, y: number, z: number): Vector3 {
        return { x: x, y: y, z: z };
    }

    static convertToVector2(v: Vector3): Vector2 {
        return { x: v.x, y: v.y };
    }

    static convertToVectorXZ(v: Vector3): VectorXZ {
        return { x: v.x, z: v.z };
    }

    static equals(v1: Vector3, v2: Vector3): boolean {
        return v1.x === v2.x && v1.y === v2.y && v1.z === v2.z;
    }

    // === calculation ===

    static add(v1: Vector3, v2: Vector3): Vector3 {
        return { x: v1.x + v2.x, y: v1.y + v2.y, z: v1.z + v2.z };
    }

    static sub(v1: Vector3, v2: Vector3): Vector3 {
        return { x: v1.x - v2.x, y: v1.y - v2.y, z: v1.z - v2.z };
    }

    static inverse(v: Vector3): Vector3 {
        return { x: -v.x, y: -v.y, z: -v.z };
    }

    static normalize(v: Vector3): Vector3 {
        const length = this.length(v);
        return { x: v.x / length, y: v.y / length, z: v.z / length };
    }

    static lengthSquared(v: Vector3): number {
        return v.x ** 2 + v.y ** 2 + v.z ** 2;
    }

    static length(v: Vector3): number {
        return Math.sqrt(this.lengthSquared(v));
    }

    static distanceSquared(v1: Vector3, v2: Vector3): number {
        return this.lengthSquared(this.sub(v1, v2));
    }

    static distance(v1: Vector3, v2: Vector3): number {
        return this.length(this.sub(v1, v2));
    }

    /** @returns radian */
    static angle(v1: Vector3, v2: Vector3): number {
        const denominator = Math.sqrt(this.lengthSquared(v1) * this.lengthSquared(v2));
        if (denominator === 0) {
            console.warn(warnPrefix + "angle: zero length vectors - returning infinity");
            return Infinity;
        }
        return Math.acos(_Math_Utils.clamp(this.dot(v1, v2) / denominator, -1, 1));
    }

    static rotateX(v: Vector3, rad: number): Vector3 {
        const c = Math.cos(rad),
            s = Math.sin(rad);
        return { x: v.x, y: v.y * c - v.z * s, z: v.y * s + v.z * c };
    }

    static rotateY(v: Vector3, rad: number): Vector3 {
        const c = Math.cos(rad),
            s = Math.sin(rad);
        return { x: v.x * c + v.z * s, y: v.y, z: -v.x * s + v.z * c };
    }

    static rotateZ(v: Vector3, rad: number): Vector3 {
        const c = Math.cos(rad),
            s = Math.sin(rad);
        return { x: v.x * c - v.y * s, y: v.x * s + v.y * c, z: v.z };
    }

    static dot(v1: Vector3, v2: Vector3): number {
        return v1.x * v2.x + v1.y * v2.y + v1.x * v2.z;
    }

    static cross(v1: Vector3, v2: Vector3): Vector3 {
        return {
            x: v1.y * v2.z - v1.z * v2.y,
            y: v1.z * v2.x - v1.x * v2.z,
            z: v1.x * v2.y - v1.y * v2.x,
        };
    }

    // === scalar ===

    static addScalar(v: Vector3, s: number): Vector3 {
        return { x: v.x + s, y: v.y + s, z: v.z + s };
    }

    static subScalar(v: Vector3, s: number): Vector3 {
        return { x: v.x - s, y: v.y - s, z: v.z - s };
    }

    static multiplyScalar(v: Vector3, s: number): Vector3 {
        return { x: v.x * s, y: v.y * s, z: v.z * s };
    }

    static divideScalar(v: Vector3, s: number): Vector3 {
        if (s === 0) {
            console.warn(warnPrefix + "divideScalar: division by zero - returning infinite components");
            return this.#_Infinity;
        }
        const inv = 1 / s;
        return { x: v.x * inv, y: v.y * inv, z: v.z * inv };
    }
};

export const vec3utils = _Vector3;
