type ClientEnv = {
  VITE_API_BASE_URL?: string;
  VITE_USE_DEMO_API?: string;
};

const trimTrailingSlash = (value: string) => value.replace(/\/+$/, "");

export const getApiBaseUrl = (env: ClientEnv = import.meta.env) => {
  const configuredUrl = env.VITE_API_BASE_URL?.trim();

  return configuredUrl ? trimTrailingSlash(configuredUrl) : "/api";
};

export const shouldUseDemoApi = (env: ClientEnv = import.meta.env) => env.VITE_USE_DEMO_API !== "false";

export const getServiceApiBaseUrl = (env: ClientEnv = import.meta.env) =>
  shouldUseDemoApi(env) ? "/api/demo" : getApiBaseUrl(env);
