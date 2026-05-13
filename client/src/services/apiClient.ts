import axios from "axios";

import { getServiceApiBaseUrl, shouldUseDemoApi } from "../lib/apiConfig";
import { demoAdapter } from "./demoAdapter";

export const apiClient = axios.create({
  adapter: shouldUseDemoApi() ? demoAdapter : undefined,
  baseURL: getServiceApiBaseUrl(),
  withCredentials: true
});
