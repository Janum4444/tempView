/// <reference types="vite/client" />

declare global {
  interface ViteTypeOptions {
    strictImportMetaEnv: unknown;
  }

  interface ImportMetaEnv {
    // Excluded ISO 3166-1 Alpha-2 Country Codes for International Phone Input
    readonly VITE_APP_EXCLUDED_ISO_3166_1_ALPHA2_COUNTRY_CODES: string;
  }

  interface ImportMeta {
    readonly env: ImportMetaEnv;
  }
}