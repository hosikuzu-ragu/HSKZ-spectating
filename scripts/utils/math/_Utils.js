//@ts-check

const _Utils = class {

  /**
   * @param {Number} rad 
   * @returns {Number}
   */
  static radToDig(rad) {
    return rad * 180 / Math.PI
  }

  /**
   * @param {Number} dig 
   * @returns {Number}
   */
  static digToRad(dig) {
    return dig * Math.PI / 180
  }

  /**
   * @param {Number} value 
   * @param {Number} min 
   * @param {Number} max 
   * @returns {Number} 
   */
  static clamp(value, min, max) {
    if (min > max) throw new Error('clamp: min must be <= max')
    return value < min ? min : (value > max ? max : value)
  }

}
export const _Math_Utils = _Utils
