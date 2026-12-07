module.exports = {
  preset: 'jest-expo',
  resolver: '<rootDir>/jest/resolver.js',
  setupFiles: ['<rootDir>/jest/setup.js'],
  testPathIgnorePatterns: ['/node_modules/', '/android/'],
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|@react-navigation/.*|react-navigation|@testing-library|nativewind|react-native-css-interop|zustand))',
  ],
  moduleNameMapper: {
    '[.]css$': '<rootDir>/jest/styleMock.js',
  },
  collectCoverageFrom: ['src/**/*.{ts,tsx}', '!src/**/*.d.ts'],
};
