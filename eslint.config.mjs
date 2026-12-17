import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';

/**
 * إعداد ESLint موحد (flat config) لكل أجزاء المشروع.
 * - قواعد الأنواع تعمل عبر projectService بحيث يحل كل مجال عمل إعداداته.
 * - ملفات الأدوات والإعدادات خارج نطاق الفحص (هي مسؤولية أدوات البناء).
 * - استثناء موثق واحد: مستودعات SQLite المتزامنة معفية من require-await
 *   لأنها تنفذ عقدًا غير متزامن بمكتبة متزامنة عمدًا (وثيقة في ARCHITECTURE.md).
 */
export default tseslint.config(
  {
    ignores: [
      '**/dist/**',
      '**/node_modules/**',
      '**/coverage/**',
      'apps/web/public/**',
      'docs/**',
      'eslint.config.mjs',
      '**/*.config.js',
      '**/scripts/*.mjs',
      '**/vitest.config.ts',
      'apps/web/vite.config.ts',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommendedTypeChecked,
  {
    languageOptions: {
      parserOptions: {
        projectService: true,
      },
    },
    rules: {
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/no-misused-promises': 'error',
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/explicit-function-return-type': [
        'error',
        {
          allowExpressions: true,
          allowHigherOrderFunctions: true,
          allowTypedFunctionExpressions: true,
        },
      ],
      '@typescript-eslint/no-explicit-any': 'error',
    },
  },
  {
    files: ['apps/web/**/*.{ts,tsx}'],
    plugins: { 'react-hooks': reactHooks },
    rules: {
      ...reactHooks.configs.recommended.rules,
      '@typescript-eslint/no-unsafe-argument': 'off',
    },
  },
  {
    files: ['**/*.spec.ts'],
    rules: {
      '@typescript-eslint/no-unsafe-member-access': 'off',
      '@typescript-eslint/unbound-method': 'off',
    },
  },
  {
    files: ['**/infrastructure/persistence/**/*.ts'],
    rules: {
      '@typescript-eslint/require-await': 'off',
    },
  },
);
