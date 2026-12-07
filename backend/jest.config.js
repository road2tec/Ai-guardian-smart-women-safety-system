/** @type {import('jest').Config} */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src/__tests__'],
  setupFiles: ['<rootDir>/src/__tests__/setupEnv.ts'],
  testMatch: ['**/*.test.ts'],
  clearMocks: true,
  testTimeout: 30000,
};
