import js from '@eslint/js';
import tsPlugin from '@typescript-eslint/eslint-plugin';
import tsParser from '@typescript-eslint/parser';
import prettierPlugin from 'eslint-plugin-prettier';
import prettierConfig from 'eslint-config-prettier';

export default [
  // ── Global ignores ────────────────────────────────────────────────────────
  {
    ignores: ['dist/', 'node_modules/', 'coverage/', '*.log'],
  },

  // ── TypeScript source files ───────────────────────────────────────────────
  {
    files: ['src/**/*.{ts,tsx}'],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
        ecmaFeatures: { jsx: true },
      },
      globals: {
        // Browser + timer globals (no DOM types lib needed in lint)
        setTimeout: 'readonly',
        clearTimeout: 'readonly',
        setInterval: 'readonly',
        clearInterval: 'readonly',
        console: 'readonly',
        window: 'readonly',
        document: 'readonly',
        globalThis: 'readonly',
        performance: 'readonly',
        AbortController: 'readonly',
        AbortSignal: 'readonly',
        DOMException: 'readonly',
        FrameRequestCallback: 'readonly',
      },
    },
    plugins: {
      '@typescript-eslint': tsPlugin,
      prettier: prettierPlugin,
    },
    rules: {
      // ── ESLint core ──────────────────────────────────────────────────────
      ...js.configs.recommended.rules,

      // ── TypeScript ───────────────────────────────────────────────────────
      ...tsPlugin.configs.recommended.rules,
      // TS function overloads trigger ESLint core no-redeclare; TS handles it.
      'no-redeclare': 'off',
      '@typescript-eslint/no-redeclare': 'error',
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      '@typescript-eslint/no-non-null-assertion': 'warn',
      // Allow callContext as a named `this` alias (used in debounce/throttle).
      '@typescript-eslint/no-this-alias': ['error', { allowedNames: ['callContext'] }],
      '@typescript-eslint/consistent-type-imports': [
        'error',
        { prefer: 'type-imports', fixStyle: 'inline-type-imports' },
      ],

      // ── Style / safety ───────────────────────────────────────────────────
      'no-console': ['warn', { allow: ['warn', 'error'] }],
      'no-debugger': 'warn',
      'prefer-const': 'error',
      'no-var': 'error',

      // ── Prettier (must be last to override conflicting rules) ─────────────
      ...prettierConfig.rules,
      'prettier/prettier': 'error',
    },
  },
];
