module.exports = api => {
  const isTest = api.env('test');
  api.cache.using(() => isTest);
  return {
    // NativeWind rewrites JSX for className support. Jest doesn't need it, and it
    // breaks jest.mock factories. babel-preset-expo adds the worklets plugin itself.
    presets: isTest
      ? ['babel-preset-expo']
      : [['babel-preset-expo', { jsxImportSource: 'nativewind' }], 'nativewind/babel'],
  };
};
