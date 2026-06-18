export default {
    plugins: ['prettier-plugin-blade'],

    semi: true,
    singleQuote: false,
    trailingComma: 'es5',
    printWidth: 100,
    bracketSpacing: true,
    jsxSingleQuote: false,

    overrides: [
        {
            files: '*.blade.php',
            options: {
                parser: 'blade',
            },
        },
    ],
};
