import js from '@eslint/js';import ts from 'typescript-eslint';export default ts.config({ignores:['dist','*.config.js']},js.configs.recommended,...ts.configs.recommended);
