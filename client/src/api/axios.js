import axios from "axios";

const api = axios.create({ baseURL: "/", withCredentials: true, timeout: 10000 });

api.interceptors.request.use(config => {
    if (!["get", "head", "options"].includes((config.method || "get").toLowerCase())) {
        config.headers.set("X-MedhaMancha-CSRF", "1");
    }
    return config;
});

export default api;
