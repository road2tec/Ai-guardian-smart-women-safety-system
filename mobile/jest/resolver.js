const fs = require('fs');

/**
 * Reanimated 4 / Worklets ship `initializers.native.ts` files that need the native
 * runtime. In Jest we swap them for their JS (web) implementations so the
 * official `react-native-reanimated/mock` can load.
 */
const JS_ONLY_PKG = /[\\/]react-native-(worklets|reanimated)[\\/]/;
const NATIVE_EXT = /([\\/]initializers)\.native(\.[cm]?[jt]sx?)$/;

module.exports = (request, options) => {
  const resolved = options.defaultResolver(request, options);
  if (JS_ONLY_PKG.test(resolved) && NATIVE_EXT.test(resolved)) {
    const jsVariant = resolved.replace(NATIVE_EXT, '$1$2');
    if (fs.existsSync(jsVariant)) {
      return jsVariant;
    }
  }
  return resolved;
};
