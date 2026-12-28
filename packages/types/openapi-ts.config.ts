import type { UserConfig } from '@hey-api/openapi-ts';

export const openApiConfig = {
  output: [
    {
      clean: false,
      postProcess: ['prettier', 'eslint'],
      path: 'src/',
      fileName: { name: 'fpsak' },
    },
    {
      clean: false,
      postProcess: ['prettier', 'eslint'],
      path: 'src/los',
      fileName: { name: 'fplos' },
    },
  ],
  parser: {
    transforms: {
      readWrite: false,
    },
  },
  plugins: [
    {
      name: '@hey-api/typescript',
      definitions: {
        case: 'preserve',
      },
      exportFromIndex: false,
    },
  ],
} satisfies Omit<UserConfig, 'input'>;
