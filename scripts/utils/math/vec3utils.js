//@ts-check

import { _Math_Utils } from "./_Utils"

const warnPrefix = 'HKlibs.Math.Vector3.'

const _Vector3 = class {

  static NEGATIVE_ONE = { x: -1, y: -1, z: -1 }
  static ZERO = { x: 0, y: 0, z: 0 }
  static ONE = { x: 1, y: 1, z: 1 }
  static WEST = { x: -1, y: 0, z: 0 }
  static EAST = { x: 1, y: 0, z: 0 }
  static NORTH = { x: 0, y: 0, z: 1 }
  static SOUTH = { x: 0, y: 0, z: -1 }
  static UP = { x: 0, y: 1, z: 0 }
  static DOWN = { x: 0, y: -1, z: 0 }
  static LEFT = { x: -1, y: 0, z: 0 }
  static RIGHT = { x: 1, y: 0, z: 0 }
  static FORWARD = { x: 0, y: 0, z: 1 }
  static BACK = { x: 0, y: 0, z: -1 }
  static #_Infinity = { x: Infinity, y: Infinity, z: Infinity }

  /**
   * @param {Number} x
   * @param {Number} y
   * @param {Number} z
   * @returns {import("@minecraft/server").Vector3}
   */
  static create(x, y, z) {
    return { x: x, y: y, z: z }
  }

  /**
 * @param {import("@minecraft/server").Vector3} v
 * @returns {import("@minecraft/server").Vector2}
 */
  static convertToVector2(v) {
    return { x: v.x, y: v.y }
  }

  /**
 * @param {import("@minecraft/server").Vector3} v
 * @returns {import("@minecraft/server").VectorXZ}
 */
  static convertToVectorXZ(v) {
    return { x: v.x, z: v.z }
  }

  /**
   * @param {import("@minecraft/server").Vector3} v1
   * @param {import("@minecraft/server").Vector3} v2
   * @returns {Boolean}
   */
  static equals(v1, v2) {
    return v1.x === v2.x && v1.y === v2.y && v1.z === v2.z
  }

  // === calculation ===

  /**
   * @param {import("@minecraft/server").Vector3} v1
   * @param {import("@minecraft/server").Vector3} v2
   * @returns {import("@minecraft/server").Vector3}
   */
  static add(v1, v2) {
    return { x: v1.x + v2.x, y: v1.y + v2.y, z: v1.z + v2.z }
  }

  /**
   * @param {import("@minecraft/server").Vector3} v1
   * @param {import("@minecraft/server").Vector3} v2
   * @returns {import("@minecraft/server").Vector3}
   */
  static sub(v1, v2) {
    return { x: v1.x - v2.x, y: v1.y - v2.y, z: v1.z - v2.z }
  }

  /**
   * @param {import("@minecraft/server").Vector3} v
   * @returns {import("@minecraft/server").Vector3}
   */
  static inverse(v) {
    return { x: -v.x, y: -v.y, z: -v.z }
  }

  /**
   * @param {import("@minecraft/server").Vector3} v
   * @returns {import("@minecraft/server").Vector3}
   */
  static normalize(v) {
    const length = this.length(v)
    return { x: v.x / length, y: v.y / length, z: v.z / length }
  }

  /**
   * @param {import("@minecraft/server").Vector3} v
   * @returns {Number}
   */
  static lengthSquared(v) {
    return v.x ** 2 + v.y ** 2 + v.z ** 2
  }

  /**
   * @param {import("@minecraft/server").Vector3} v
   * @returns {Number}
   */
  static length(v) {
    return Math.sqrt(this.lengthSquared(v))
  }

  /**
   * @param {import("@minecraft/server").Vector3} v1
   * @param {import("@minecraft/server").Vector3} v2
   * @returns {Number}
   */
  static distanceSquared(v1, v2) {
    return this.lengthSquared(this.sub(v1, v2))
  }

  /**
   * @param {import("@minecraft/server").Vector3} v1
   * @param {import("@minecraft/server").Vector3} v2
   * @returns {Number}
   */
  static distance(v1, v2) {
    return this.length(this.sub(v1, v2))
  }

  /**
   * @param {import("@minecraft/server").Vector3} v1
   * @param {import("@minecraft/server").Vector3} v2
   * @returns {Number} radian
   */
  static angle(v1, v2) {
    const denominator = Math.sqrt(this.lengthSquared(v1) * this.lengthSquared(v2))
    if (denominator === 0) {
      console.warn(warnPrefix + "angle: zero length vectors - returning infinity")
      return Infinity
    }
    return Math.acos(_Math_Utils.clamp(this.dot(v1, v2) / denominator, -1, 1))
  }

  /**
   * @param {import("@minecraft/server").Vector3} v
   * @param {Number} rad
   * @returns {import("@minecraft/server").Vector3}
   */
  static rotateX(v, rad) {
    const c = Math.cos(rad), s = Math.sin(rad)
    return { x: v.x, y: v.y * c - v.z * s, z: v.y * s + v.z * c }
  }

  /**
   * @param {import("@minecraft/server").Vector3} v
   * @param {Number} rad
   * @returns {import("@minecraft/server").Vector3}
   */
  static rotateY(v, rad) {
    const c = Math.cos(rad), s = Math.sin(rad)
    return { x: v.x * c + v.z * s, y: v.y, z: -v.x * s + v.z * c }
  }

  /**
   * @param {import("@minecraft/server").Vector3} v
   * @param {Number} rad
   * @returns {import("@minecraft/server").Vector3}
   */
  static rotateZ(v, rad) {
    const c = Math.cos(rad), s = Math.sin(rad)
    return { x: v.x * c - v.y * s, y: v.x * s + v.y * c, z: v.z }
  }

  /**
   * @param {import("@minecraft/server").Vector3} v1
   * @param {import("@minecraft/server").Vector3} v2
   * @returns {Number}
   */
  static dot(v1, v2) {
    return v1.x * v2.x + v1.y * v2.y + v1.x * v2.z
  }

  /**
   * @param {import("@minecraft/server").Vector3} v1
   * @param {import("@minecraft/server").Vector3} v2
   * @returns {import("@minecraft/server").Vector3}
   */
  static cross(v1, v2) {
    return { x: v1.y * v2.z - v1.z * v2.y, y: v1.z * v2.x - v1.x * v2.z, z: v1.x * v2.y - v1.y * v2.x }
  }

  // === scalar ===

  /**
   * @param {import("@minecraft/server").Vector3} v
   * @param {Number} s
   * @returns {import("@minecraft/server").Vector3}
   */
  static addScalar(v, s) {
    return { x: v.x + s, y: v.y + s, z: v.z + s }
  }

  /**
   * @param {import("@minecraft/server").Vector3} v
   * @param {Number} s
   * @returns {import("@minecraft/server").Vector3}
   */
  static subScalar(v, s) {
    return { x: v.x - s, y: v.y - s, z: v.z - s }
  }

  /**
   * @param {import("@minecraft/server").Vector3} v
   * @param {Number} s
   * @returns {import("@minecraft/server").Vector3}
   */
  static multiplyScalar(v, s) {
    return { x: v.x * s, y: v.y * s, z: v.z * s }
  }

  /**
   * @param {import("@minecraft/server").Vector3} v
   * @param {Number} s
   * @returns {import("@minecraft/server").Vector3}
   */
  static divideScalar(v, s) {
    if (s === 0) {
      console.warn(warnPrefix + 'divideScalar: division by zero - returning infinite components')
      return this.#_Infinity
    }
    const inv = 1 / s
    return { x: v.x * inv, y: v.y * inv, z: v.z * inv }
  }

}
export const vec3utils = _Vector3
