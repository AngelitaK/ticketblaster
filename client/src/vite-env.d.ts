/// <reference types="vite/client" />
interface ImportMetaEnv {
    readonly VITE_API_BASE_URL: string;
    readonly VITE_STORAGE_KEY: string;
    readonly VITE_URL_ENVIRONMENT_PREFIX: string;
}

interface ImportMeta {
    readonly env: ImportMetaEnv;
}
