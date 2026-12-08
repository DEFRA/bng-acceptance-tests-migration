const { defineConfig } = require('eslint/config')
const js = require('@eslint/js')
const globals = require('globals')
const eslintPluginPrettier = require('eslint-plugin-prettier')
const eslintConfigPrettier = require('eslint-config-prettier/flat')
const { configs: wdioConfig } = require('eslint-plugin-wdio')

module.exports = defineConfig([
  {
    ignores: ['allure-results/', 'allure-report/', 'docker/']
  },

  js.configs.recommended,

  wdioConfig['flat/recommended'],

  {
    files: ['**/*.js'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'commonjs',
      globals: {
        ...globals.node
      }
    },
    plugins: {
      prettier: eslintPluginPrettier
    },
    rules: {
      'prettier/prettier': 'error',
      'no-console': 'error',
      'no-unused-vars': ['error', { argsIgnorePattern: '^_' }]
    }
  },

  eslintConfigPrettier
])
