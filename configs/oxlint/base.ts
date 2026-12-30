import { defineConfig } from 'oxlint';

export default defineConfig({
  // Pure-transplant baseline (ADR 0015): every built-in category is off and only
  // rules explicitly migrated from ESLint are enabled, so the migration stays
  // verifiable as "zero new diagnostics". Do not enable categories.
  categories: {
    correctness: 'off',
    nursery: 'off',
    pedantic: 'off',
    perf: 'off',
    restriction: 'off',
    style: 'off',
    suspicious: 'off',
  },
  // Type-aware rules run through oxlint-tsgolint (exact-pinned; manual upgrades
  // only — re-run the parity check on every bump, see ADR 0015).
  options: {
    typeAware: true,
  },
  // Setting `plugins` replaces oxlint's default set, so the defaults we rely
  // on are listed explicitly. The React-family plugins live in react.ts /
  // next.ts; extending configs merges (unions) plugin lists.
  plugins: ['typescript', 'import', 'unicorn'],
  // Rules migrated from ESLint with severities mirrored and options
  // transplanted from the effective (resolved) ESLint config:
  // - type-aware typescript-eslint rules (#1113)
  // - core JS rules — the @vercel/style-guide-era groups plus eslint
  //   recommended — and the remaining typescript-eslint syntactic rules
  //   (#1114, enumerated via @oxlint/migrate)
  //
  // Documented drops (ADR 0015):
  // - react-x/no-leaked-conditional-rendering: type-aware with no oxlint
  //   equivalent; the syntactic substitute react/jsx-no-leaked-render was
  //   rejected (~1,150 false positives in the POC). Restore if oxlint ever
  //   supports it; until then leaked renders are caught by review and tests.
  // - no-octal, no-octal-escape, no-dupe-args: oxc deliberately omits them —
  //   superseded by strict mode, and the whole lint surface is ESM/TS.
  // - no-undef: nursery-only in oxlint and zero plain-JS files in the lint
  //   surface (the TS surface is covered by the compiler).
  // - react/jsx-uses-vars: its only effect is marking JSX identifiers as used
  //   for no-unused-vars, which now runs in oxlint and understands JSX
  //   natively.
  //
  // Not migrated, not dropped — they stay in ESLint with notes (empirical
  // criterion, ADR 0015; full residual inventory in docs/linting.md):
  // - oxlint does not implement them: typescript-eslint's naming-convention
  //   (flagged type-aware but our options use no type-aware selectors),
  //   camelcase, no-undef-init, the React Compiler-powered react-hooks rules
  //   (eslint-plugin-react-hooks v7 recommended minus rules-of-hooks and
  //   exhaustive-deps, which moved here),
  //   import-x/{no-extraneous-dependencies,no-relative-packages,
  //   no-useless-path-segments}, the eslint-comments plugin, and the
  //   tailwind/tsdoc/turbo/storybook/custom-typography surfaces.
  //
  // typescript/no-deprecated was CI-only in ESLint, but every lint script sets
  // CI=true, so it is unconditionally on here.
  rules: {
    'array-callback-return': [
      'error',
      {
        allowImplicit: true,
        checkForEach: false,
        allowVoid: false,
      },
    ],
    'block-scoped-var': 'error',
    'default-case-last': 'error',
    'default-param-last': 'error',
    eqeqeq: 'error',
    'for-direction': 'error',
    'func-names': ['error', 'as-needed'],
    'grouped-accessor-pairs': [
      'error',
      'anyOrder',
      {
        enforceForTSTypes: false,
      },
    ],
    'new-cap': [
      'error',
      {
        capIsNew: false,
        capIsNewExceptions: [
          'Array',
          'Boolean',
          'Date',
          'Error',
          'Function',
          'Number',
          'Object',
          'RegExp',
          'String',
          'Symbol',
          'BigInt',
        ],
        newIsCap: true,
        newIsCapExceptions: [],
        properties: true,
      },
    ],
    'no-alert': 'error',
    'no-array-constructor': 'error',
    'no-async-promise-executor': 'error',
    'no-bitwise': [
      'error',
      {
        allow: [],
        int32Hint: false,
      },
    ],
    'no-caller': 'error',
    'no-case-declarations': 'error',
    'no-compare-neg-zero': 'error',
    'no-cond-assign': ['error', 'except-parens'],
    'no-console': 'error',
    'no-constant-binary-expression': 'error',
    'no-constant-condition': [
      'error',
      {
        checkLoops: 'allExceptWhileTrue',
      },
    ],
    'no-constructor-return': 'error',
    'no-control-regex': 'error',
    'no-debugger': 'error',
    'no-delete-var': 'error',
    'no-dupe-else-if': 'error',
    'no-duplicate-case': 'error',
    'no-else-return': [
      'warn',
      {
        allowElseIf: true,
      },
    ],
    'no-empty': [
      'error',
      {
        allowEmptyCatch: false,
      },
    ],
    'no-empty-character-class': 'error',
    'no-empty-function': [
      'error',
      {
        allow: [],
      },
    ],
    'no-empty-pattern': [
      'error',
      {
        allowObjectPatternsAsParameters: false,
      },
    ],
    'no-empty-static-block': 'error',
    'no-eval': [
      'error',
      {
        allowIndirect: false,
      },
    ],
    'no-ex-assign': 'error',
    'no-extend-native': [
      'error',
      {
        exceptions: [],
      },
    ],
    'no-extra-bind': 'error',
    'no-extra-boolean-cast': 'error',
    'no-extra-label': 'error',
    'no-fallthrough': [
      'error',
      {
        allowEmptyCase: false,
        reportUnusedFallthroughComment: false,
      },
    ],
    'no-global-assign': [
      'error',
      {
        exceptions: [],
      },
    ],
    'no-implicit-coercion': [
      'warn',
      {
        allow: ['!!'],
        boolean: true,
        disallowTemplateShorthand: false,
        number: true,
        string: true,
      },
    ],
    'no-invalid-regexp': 'error',
    'no-irregular-whitespace': [
      'error',
      {
        skipComments: false,
        skipJSXText: false,
        skipRegExps: false,
        skipStrings: true,
        skipTemplates: false,
      },
    ],
    'no-iterator': 'error',
    'no-label-var': 'error',
    'no-labels': [
      'error',
      {
        allowLoop: false,
        allowSwitch: false,
      },
    ],
    'no-lone-blocks': 'error',
    'no-lonely-if': 'warn',
    'no-loop-func': 'error',
    'no-loss-of-precision': 'error',
    'no-misleading-character-class': [
      'error',
      {
        allowEscape: false,
      },
    ],
    'no-multi-assign': [
      'error',
      {
        ignoreNonDeclaration: false,
      },
    ],
    'no-new': 'error',
    'no-new-func': 'error',
    'no-new-wrappers': 'error',
    'no-nonoctal-decimal-escape': 'error',
    'no-param-reassign': 'error',
    'no-promise-executor-return': [
      'error',
      {
        allowVoid: false,
      },
    ],
    'no-proto': 'error',
    'no-prototype-builtins': 'error',
    'no-regex-spaces': 'error',
    'no-return-assign': ['error', 'except-parens'],
    'no-script-url': 'error',
    'no-self-assign': [
      'error',
      {
        props: true,
      },
    ],
    'no-self-compare': 'error',
    'no-sequences': [
      'error',
      {
        allowInParentheses: true,
      },
    ],
    'no-shadow': 'error',
    'no-shadow-restricted-names': [
      'error',
      {
        reportGlobalThis: false,
      },
    ],
    'no-sparse-arrays': 'error',
    'no-template-curly-in-string': 'error',
    'no-unneeded-ternary': [
      'error',
      {
        defaultAssignment: true,
      },
    ],
    'no-unreachable-loop': 'error',
    'no-unsafe-finally': 'error',
    'no-unsafe-optional-chaining': [
      'error',
      {
        disallowArithmeticOperators: false,
      },
    ],
    'no-unused-expressions': [
      'error',
      {
        allowShortCircuit: false,
        allowTaggedTemplates: false,
        allowTernary: false,
      },
    ],
    'no-unused-labels': 'error',
    'no-unused-private-class-members': 'error',
    'no-unused-vars': [
      'error',
      {
        args: 'after-used',
        argsIgnorePattern: '^_',
        ignoreRestSiblings: false,
        vars: 'all',
        varsIgnorePattern: '^_',
      },
    ],
    'no-useless-backreference': 'error',
    'no-useless-call': 'error',
    'no-useless-catch': 'error',
    'no-useless-computed-key': [
      'warn',
      {
        enforceForClassMembers: true,
      },
    ],
    'no-useless-concat': 'error',
    'no-useless-constructor': 'error',
    'no-useless-escape': [
      'error',
      {
        allowRegexCharacters: [],
      },
    ],
    'no-useless-rename': [
      'warn',
      {
        ignoreDestructuring: false,
        ignoreImport: false,
        ignoreExport: false,
      },
    ],
    'no-useless-return': 'warn',
    'no-var': 'error',
    'object-shorthand': 'warn',
    'prefer-const': [
      'error',
      {
        destructuring: 'any',
        ignoreReadBeforeAssign: false,
      },
    ],
    'prefer-named-capture-group': 'error',
    'prefer-numeric-literals': 'error',
    'prefer-object-spread': 'warn',
    'prefer-regex-literals': [
      'error',
      {
        disallowRedundantWrapping: false,
      },
    ],
    'prefer-rest-params': 'error',
    'prefer-spread': 'error',
    'prefer-template': 'warn',
    'require-yield': 'error',
    'symbol-description': 'error',
    'use-isnan': [
      'error',
      {
        enforceForIndexOf: false,
        enforceForSwitchCase: true,
      },
    ],
    'valid-typeof': [
      'error',
      {
        requireStringLiterals: false,
      },
    ],
    yoda: [
      'warn',
      'never',
      {
        exceptRange: false,
        onlyEquality: false,
      },
    ],
    'import/consistent-type-specifier-style': ['error', 'prefer-top-level'],
    'import/first': 'error',
    'import/newline-after-import': 'warn',
    'import/no-absolute-path': 'error',
    // import-x ran this CI-only, but every lint script sets CI=true, so it is
    // unconditionally on here. oxlint's default ignoreTypes: true matches
    // import-x's effective behavior — measured: ignoreTypes: false flags 3
    // type-only cycles in packages/ui that import-x never reported.
    'import/no-cycle': [
      'error',
      {
        maxDepth: 3,
      },
    ],
    'import/no-default-export': 'error',
    'import/no-mutable-exports': 'error',
    'import/no-self-import': 'error',
    'typescript/adjacent-overload-signatures': 'error',
    'typescript/array-type': 'error',
    'typescript/await-thenable': 'error',
    'typescript/ban-ts-comment': [
      'error',
      {
        minimumDescriptionLength: 10,
      },
    ],
    'typescript/ban-tslint-comment': 'error',
    'typescript/class-literal-property-style': 'error',
    'typescript/consistent-generic-constructors': 'error',
    'typescript/consistent-indexed-object-style': 'error',
    'typescript/consistent-type-assertions': 'error',
    'typescript/consistent-type-definitions': 'error',
    'typescript/consistent-type-exports': [
      'warn',
      {
        fixMixedExportsWithInlineTypeSpecifier: true,
      },
    ],
    'typescript/consistent-type-imports': [
      'warn',
      {
        prefer: 'type-imports',
        fixStyle: 'separate-type-imports',
      },
    ],
    'typescript/dot-notation': 'error',
    'typescript/method-signature-style': 'warn',
    'typescript/no-array-delete': 'error',
    'typescript/no-base-to-string': [
      'error',
      {
        ignoredTypeNames: [
          'Error',
          'RegExp',
          'URL',
          'URLSearchParams',
          'FormDataEntryValue',
        ],
      },
    ],
    'typescript/no-confusing-non-null-assertion': 'error',
    'typescript/no-confusing-void-expression': 'error',
    'typescript/no-deprecated': 'error',
    'typescript/no-duplicate-enum-values': 'error',
    'typescript/no-duplicate-type-constituents': 'error',
    'typescript/no-dynamic-delete': 'error',
    'typescript/no-empty-object-type': 'error',
    'typescript/no-explicit-any': 'error',
    'typescript/no-extra-non-null-assertion': 'error',
    'typescript/no-extraneous-class': 'error',
    'typescript/no-floating-promises': 'error',
    'typescript/no-for-in-array': 'error',
    'typescript/no-implied-eval': 'error',
    'typescript/no-inferrable-types': 'error',
    'typescript/no-invalid-void-type': 'error',
    'typescript/no-meaningless-void-operator': 'error',
    'typescript/no-misused-new': 'error',
    'typescript/no-misused-promises': [
      'warn',
      {
        checksVoidReturn: false,
      },
    ],
    'typescript/no-misused-spread': 'error',
    'typescript/no-mixed-enums': 'error',
    'typescript/no-namespace': 'error',
    'typescript/no-non-null-asserted-nullish-coalescing': 'error',
    'typescript/no-non-null-asserted-optional-chain': 'error',
    'typescript/no-non-null-assertion': 'error',
    'typescript/no-redundant-type-constituents': 'warn',
    'typescript/no-require-imports': 'error',
    'typescript/no-this-alias': 'error',
    'typescript/no-unnecessary-boolean-literal-compare': 'error',
    'typescript/no-unnecessary-condition': 'error',
    'typescript/no-unnecessary-qualifier': 'warn',
    'typescript/no-unnecessary-template-expression': 'error',
    'typescript/no-unnecessary-type-arguments': 'error',
    'typescript/no-unnecessary-type-assertion': 'error',
    'typescript/no-unnecessary-type-constraint': 'error',
    'typescript/no-unnecessary-type-conversion': 'error',
    'typescript/no-unnecessary-type-parameters': 'error',
    'typescript/no-unsafe-argument': 'error',
    'typescript/no-unsafe-assignment': 'error',
    'typescript/no-unsafe-call': 'error',
    'typescript/no-unsafe-declaration-merging': 'error',
    'typescript/no-unsafe-enum-comparison': 'error',
    'typescript/no-unsafe-function-type': 'error',
    'typescript/no-unsafe-member-access': 'error',
    'typescript/no-unsafe-return': 'error',
    'typescript/no-unsafe-unary-minus': 'error',
    'typescript/no-useless-default-assignment': 'error',
    'typescript/no-wrapper-object-types': 'error',
    'typescript/non-nullable-type-assertion-style': 'error',
    'typescript/only-throw-error': 'error',
    'typescript/prefer-as-const': 'error',
    'typescript/prefer-find': 'error',
    'typescript/prefer-for-of': 'error',
    'typescript/prefer-function-type': 'error',
    'typescript/prefer-includes': 'error',
    'typescript/prefer-literal-enum-member': 'error',
    'typescript/prefer-namespace-keyword': 'error',
    'typescript/prefer-nullish-coalescing': 'error',
    'typescript/prefer-optional-chain': 'error',
    'typescript/prefer-promise-reject-errors': 'error',
    'typescript/prefer-reduce-type-parameter': 'error',
    'typescript/prefer-regexp-exec': 'warn',
    'typescript/prefer-return-this-type': 'error',
    'typescript/prefer-string-starts-ends-with': 'error',
    'typescript/related-getter-setter-pairs': 'error',
    'typescript/require-array-sort-compare': [
      'error',
      {
        ignoreStringArrays: true,
      },
    ],
    'typescript/require-await': 'error',
    'typescript/restrict-plus-operands': [
      'error',
      {
        allowAny: false,
        allowBoolean: false,
        allowNullish: false,
        allowNumberAndString: false,
        allowRegExp: false,
      },
    ],
    'typescript/restrict-template-expressions': [
      'warn',
      {
        allow: [
          {
            name: ['Error', 'URL', 'URLSearchParams'],
            from: 'lib',
          },
        ],
        allowAny: true,
        allowBoolean: true,
        allowNullish: true,
        allowNumber: true,
        allowRegExp: true,
      },
    ],
    'typescript/return-await': ['error', 'error-handling-correctness-only'],
    'typescript/switch-exhaustiveness-check': 'error',
    'typescript/triple-slash-reference': 'error',
    'typescript/unbound-method': 'error',
    'typescript/unified-signatures': 'error',
    'typescript/use-unknown-in-catch-callback-variable': 'error',
    'unicorn/filename-case': [
      'error',
      {
        case: 'kebabCase',
      },
    ],
    'unicorn/prefer-node-protocol': 'warn',
  },
  overrides: [
    {
      // Core rules the typescript-eslint shim disabled on TS files (the
      // compiler subsumes them); ESLint ran them on plain .js only. Mirror
      // that surface. The repo currently lints zero plain-JS files, so this
      // only matters if one ever appears.
      files: ['**/*.js'],
      rules: {
        'constructor-super': 'error',
        'getter-return': [
          'error',
          {
            allowImplicit: false,
          },
        ],
        'no-class-assign': 'error',
        'no-const-assign': 'error',
        'no-dupe-class-members': 'error',
        'no-dupe-keys': 'error',
        'no-func-assign': 'error',
        'no-import-assign': 'error',
        'no-new-native-nonconstructor': 'error',
        'no-obj-calls': 'error',
        'no-redeclare': [
          'error',
          {
            builtinGlobals: true,
          },
        ],
        'no-setter-return': 'error',
        'no-this-before-super': 'error',
        'no-unreachable': 'error',
        'no-unsafe-negation': [
          'error',
          {
            enforceForOrderingRelations: false,
          },
        ],
        'no-with': 'error',
      },
    },
    {
      // Declaration files only declare the default export shape (was the
      // **/*.d.ts block in the shared ESLint typescript config).
      files: ['**/*.d.ts'],
      rules: {
        'import/no-default-export': 'off',
      },
    },
    {
      // Turborepo generators require a default export (was the turbo/**/*
      // block in the shared ESLint turbo config).
      files: ['**/turbo/**'],
      rules: {
        'import/no-default-export': 'off',
      },
    },
  ],
});
