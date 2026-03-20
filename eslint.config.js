import globals from 'globals';
import pluginJs from '@eslint/js';

export default [
  {
    languageOptions: { 
      globals: globals.node,
      ecmaVersion: 'latest',
      sourceType: 'module' 
    } 
  },
  pluginJs.configs.recommended,
  {
    rules: {
      'no-unused-vars': 'warn',
      'no-console': 'off', // Usually off in Node projects to allow logging
      'semi': ['error', 'always'],
      'quotes': ['error', 'single']
    }
  }
];