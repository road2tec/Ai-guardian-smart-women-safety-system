const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['node_modules/*', 'android/*', 'ios/*', 'coverage/*', '.expo/*'],
  },
  {
    files: ['jest/**/*.js', '**/__tests__/**'],
    languageOptions: { globals: { jest: 'readonly' } },
  },
]);
