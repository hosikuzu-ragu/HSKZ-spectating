const _Utils = class {
    static radToDig(rad: number): number {
        return (rad * 180) / Math.PI;
    }

    static digToRad(dig: number): number {
        return (dig * Math.PI) / 180;
    }

    static clamp(value: number, min: number, max: number): number {
        if (min > max) throw new Error("clamp: min must be <= max");
        return value < min ? min : value > max ? max : value;
    }
};

export const _Math_Utils = _Utils;
