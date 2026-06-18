import js from '@eslint/js';
import globals from 'globals';
import pluginReact from 'eslint-plugin-react';
import pluginReactHooks from 'eslint-plugin-react-hooks';

const reactRecommended = pluginReact.configs.recommended ?? { rules: {} };
const reactJsxRuntime = pluginReact.configs['jsx-runtime'] ?? { rules: {} };
const reactHooksRecommended = pluginReactHooks.configs.recommended ?? { rules: {} };

export default [
    {
        ignores: [
            'bootstrap/**',
            'public/**',
            'storage/**',
            'vendor/**',
        ],
    },
    {
        files: ['resources/js/**/*.{js,jsx,ts,tsx}'],
        languageOptions: {
            ecmaVersion: 'latest',
            sourceType: 'module',
            parserOptions: {
                ecmaFeatures: {
                    jsx: true,
                },
            },
            globals: {
                ...globals.browser,
                ...globals.node,
                route: 'readonly',
            },
        },
        settings: {
            react: {
                version: 'detect',
            },
        },
        plugins: {
            react: pluginReact,
            'react-hooks': pluginReactHooks,
        },
        rules: {
            ...js.configs.recommended.rules,
            ...reactRecommended.rules,
            ...reactJsxRuntime.rules,
            ...reactHooksRecommended.rules,
            'react/prop-types': 'off',
            'react/no-unescaped-entities': 'off',
        },
    },
];
