import type { VectorXZ } from "@minecraft/server";
import { _Math_Utils } from "./_Utils.ts";

const warnPrefix = "HKlibs.Math.VectorXZ.";

const _VectorXZ = class {
    static MINUS_ONE: VectorXZ = { x: -1, z: -1 };
    static ZERO: VectorXZ = { x: 0, z: 0 };
    static ONE: VectorXZ = { x: 1, z: 1 };
    static #_Infinity: VectorXZ = { x: Infinity, z: Infinity };

    static create = (x: number, z: number): VectorXZ => {
        return { x: x, z: z };
    };

    static equals(v1: VectorXZ, v2: VectorXZ): boolean {
        return v1.x === v2.x && v1.z === v2.z;
    }

    // === calculation ===

    static add(v1: VectorXZ, v2: VectorXZ): VectorXZ {
        return { x: v1.x + v2.x, z: v1.z + v2.z };
    }

    static sub(v1: VectorXZ, v2: VectorXZ): VectorXZ {
        return { x: v1.x - v2.x, z: v1.z - v2.z };
    }

    static inverse(v: VectorXZ): VectorXZ {
        return { x: -v.x, z: -v.z };
    }

    static normalize(v: VectorXZ): VectorXZ {
        const length = this.length(v);
        return { x: v.x / length, z: v.z / length };
    }

    static lengthSquared(v: VectorXZ): number {
        return v.x ** 2 + v.z ** 2;
    }

    static length(v: VectorXZ): number {
        return Math.sqrt(this.lengthSquared(v));
    }

    static distanceSquared(v1: VectorXZ, v2: VectorXZ): number {
        return this.lengthSquared(this.sub(v1, v2));
    }

    static distance(v1: VectorXZ, v2: VectorXZ): number {
        return this.length(this.sub(v1, v2));
    }

    /** @returns radian */
    static angle(v1: VectorXZ, v2: VectorXZ): number {
        const denominator = Math.sqrt(this.lengthSquared(v1) * this.lengthSquared(v2));
        if (denominator === 0) {
            console.warn(warnPrefix + "angle: zero length vectors - returning infinity");
            return Infinity;
        }
        return Math.acos(_Math_Utils.clamp(this.dot(v1, v2) / denominator, -1, 1));
    }

    static dot(v1: VectorXZ, v2: VectorXZ): number {
        return v1.x * v2.x + v1.x * v2.z;
    }

    // === scalar ===

    static addScalar(v: VectorXZ, s: number): VectorXZ {
        return { x: v.x + s, z: v.z + s };
    }

    static subScalar(v: VectorXZ, s: number): VectorXZ {
        return { x: v.x - s, z: v.z - s };
    }

    static multiplyScalar(v: VectorXZ, s: number): VectorXZ {
        return { x: v.x * s, z: v.z * s };
    }

    static divideScalar(v: VectorXZ, s: number): VectorXZ {
        if (s === 0) {
            console.warn(warnPrefix + "divideScalar: division by zero — returning infinite components");
            return this.#_Infinity;
        }
        const inv = 1 / s;
        return { x: v.x * inv, z: v.z * inv };
    }
};

export const vecXZutils = _VectorXZ;
