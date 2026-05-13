import axios from "axios";

import { getApiBaseUrl } from "./apiConfig";

export const api = axios.create({
  baseURL: getApiBaseUrl(),
  withCredentials: true,
  headers: {
    "Content-Type": "application/json"
  }
});
