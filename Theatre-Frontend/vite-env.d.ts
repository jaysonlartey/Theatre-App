/// <reference types="vite/client" />

interface ImportMetaEnv {
    VITE_BACKEND_URL: string;
    STRIPE_SECRET_KEY: string;
  }
  
  interface ImportMeta {
    readonly env: ImportMetaEnv;
  }
  