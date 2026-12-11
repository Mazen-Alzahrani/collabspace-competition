/// <reference types="vite/client" />

/** True only in demo builds (`pnpm dev:mock`, or VITE_MOCK=true at build time). See vite.config.ts. */
declare const __MOCK__: boolean;

interface ImportMetaEnv {
  readonly VITE_API_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
