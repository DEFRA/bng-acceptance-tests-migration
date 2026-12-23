/*
 * CDP Migration
 * Changes: type-aware promise rules and stricter general rules
 */

const { defineConfig } = require('eslint/config')
const js = require('@eslint/js')
const globals = require('globals')
const eslintPluginPrettier = require('eslint-plugin-prettier')
const eslintConfigPrettier = require('eslint-config-prettier/flat')
const { configs: wdioConfig } = require('eslint-plugin-wdio')
const tseslint = require('typescript-eslint')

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
      parser: tseslint.parser,
      parserOptions: {
        projectService: true,
        tsconfigRootDir: __dirname
      },
      globals: {
        ...globals.node
      }
    },
    plugins: {
      prettier: eslintPluginPrettier,
      '@typescript-eslint': tseslint.plugin
    },
    rules: {
      'prettier/prettier': 'error',
      'no-console': 'error',
      'no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/no-misused-promises': 'error',
      '@typescript-eslint/await-thenable': 'error',
      '@typescript-eslint/require-await': 'error',
      // The same rule as no-floating-promises above, which the WebdriverIO plugin
      // turns on when typescript-eslint is installed
      'wdio/no-floating-promise': 'off',
      eqeqeq: 'error',
      'no-shadow': 'error',
      'no-var': 'error',
      'prefer-template': 'error',
      // Catches a check with its () missing, which never runs
      'no-unused-expressions': 'error',
      'no-restricted-properties': [
        'error',
        {
          object: 'browser',
          property: 'getTitle',
          message:
            'It reads the title once, without waiting for the page to load. Use expect(browser).toHaveTitle() instead.'
        }
      ]
    }
  },

  eslintConfigPrettier
])
