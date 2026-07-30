import { defineConfig } from 'oxlint';

export default defineConfig({
  // React-family rules (#1115) — react, react-hooks, react-refresh, jsx-a11y —
  // extended by the packages whose ESLint configs extend the shared
  // react/react-library/next configs (apps/web, packages/query-kit,
  // packages/ui); the library packages never ran them. Severities and options
  // transplanted from the effective resolved ESLint config (react +
  // react-hooks + react-refresh + jsx-a11y recommended presets plus our
  // rules/react.ts). oxlint's react plugin also hosts the react-hooks and
  // react-refresh rules.
  //
  // react/jsx-no-leaked-render is NOT here: leaked-render linting is an
  // accepted coverage gap (ADR 0015) — see the header comment in base.ts.
  plugins: ['react', 'jsx-a11y'],
  rules: {
    'react/button-has-type': 'warn',
    'react/display-name': 'error',
    'react/exhaustive-deps': 'warn',
    'react/hook-use-state': 'warn',
    'react/jsx-boolean-value': 'warn',
    'react/jsx-curly-brace-presence': 'warn',
    'react/jsx-fragments': 'warn',
    'react/jsx-key': 'error',
    'react/jsx-no-comment-textnodes': 'error',
    'react/jsx-no-duplicate-props': 'error',
    'react/jsx-no-target-blank': [
      'error',
      {
        allowReferrer: true,
        links: true,
        forms: false,
      },
    ],
    'react/jsx-no-undef': 'error',
    'react/jsx-no-useless-fragment': [
      'warn',
      {
        allowExpressions: true,
      },
    ],
    'react/jsx-pascal-case': 'warn',
    'react/no-array-index-key': 'warn',
    'react/no-children-prop': 'error',
    'react/no-danger-with-children': 'error',
    'react/no-direct-mutation-state': 'error',
    'react/no-find-dom-node': 'error',
    'react/no-is-mounted': 'error',
    'react/no-render-return-value': 'error',
    'react/no-string-refs': 'error',
    'react/no-unescaped-entities': 'error',
    'react/no-unknown-property': 'error',
    'react/no-unstable-nested-components': 'error',
    'react/only-export-components': 'warn',
    'react/require-render-return': 'error',
    'react/rules-of-hooks': 'error',
    'react/self-closing-comp': 'warn',
    'jsx_a11y/alt-text': 'error',
    'jsx_a11y/anchor-has-content': 'error',
    'jsx_a11y/anchor-is-valid': 'error',
    'jsx_a11y/aria-activedescendant-has-tabindex': 'error',
    'jsx_a11y/aria-props': 'error',
    'jsx_a11y/aria-proptypes': 'error',
    'jsx_a11y/aria-role': 'error',
    'jsx_a11y/aria-unsupported-elements': 'error',
    'jsx_a11y/autocomplete-valid': 'error',
    'jsx_a11y/click-events-have-key-events': 'error',
    'jsx_a11y/heading-has-content': 'error',
    'jsx_a11y/html-has-lang': 'error',
    'jsx_a11y/iframe-has-title': 'error',
    'jsx_a11y/img-redundant-alt': 'error',
    'jsx_a11y/interactive-supports-focus': [
      'error',
      {
        tabbable: [
          'button',
          'checkbox',
          'link',
          'searchbox',
          'spinbutton',
          'switch',
          'textbox',
        ],
      },
    ],
    'jsx_a11y/label-has-associated-control': 'error',
    'jsx_a11y/media-has-caption': 'error',
    'jsx_a11y/mouse-events-have-key-events': 'error',
    'jsx_a11y/no-access-key': 'error',
    'jsx_a11y/no-autofocus': 'error',
    'jsx_a11y/no-distracting-elements': 'error',
    'jsx_a11y/no-interactive-element-to-noninteractive-role': [
      'error',
      {
        tr: ['none', 'presentation'],
        canvas: ['img'],
      },
    ],
    'jsx_a11y/no-noninteractive-element-interactions': [
      'error',
      {
        handlers: [
          'onClick',
          'onError',
          'onLoad',
          'onMouseDown',
          'onMouseUp',
          'onKeyPress',
          'onKeyDown',
          'onKeyUp',
        ],
        alert: ['onKeyUp', 'onKeyDown', 'onKeyPress'],
        body: ['onError', 'onLoad'],
        dialog: ['onKeyUp', 'onKeyDown', 'onKeyPress'],
        iframe: ['onError', 'onLoad'],
        img: ['onError', 'onLoad'],
      },
    ],
    // Options intentionally omitted (do not re-add the element->roles map).
    // oxlint 1.70.0 added a config schema for this rule whose struct combines
    // serde `deny_unknown_fields` with a `flatten`ed map — a known-incompatible
    // serde pairing — so every element key (ul/ol/li/...) is rejected as an
    // "unknown field" and any options block fails to parse. The transplanted
    // eslint-recommended map matched nothing in this repo, so oxlint's stricter
    // built-in default is parity-clean here (verified: zero diagnostics from
    // this rule at default across all packages). Restore the options if oxlint
    // fixes the schema.
    'jsx_a11y/no-noninteractive-element-to-interactive-role': 'error',
    'jsx_a11y/no-noninteractive-tabindex': [
      'error',
      {
        tags: [],
        roles: ['tabpanel'],
        allowExpressionValues: true,
      },
    ],
    'jsx_a11y/no-redundant-roles': 'error',
    'jsx_a11y/no-static-element-interactions': [
      'error',
      {
        allowExpressionValues: true,
        handlers: [
          'onClick',
          'onMouseDown',
          'onMouseUp',
          'onKeyPress',
          'onKeyDown',
          'onKeyUp',
        ],
      },
    ],
    'jsx_a11y/role-has-required-aria-props': 'error',
    'jsx_a11y/role-supports-aria-props': 'error',
    'jsx_a11y/scope': 'error',
    'jsx_a11y/tabindex-no-positive': 'error',
  },
});
