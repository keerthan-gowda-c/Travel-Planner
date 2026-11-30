import axios from "axios";
const BASE_URL = import.meta.env.VITE_API_BASE_URL
const api = axios.create({
    baseURL: BASE_URL,
    headers: { "Content-Type": "application/json" }
})

const refreshApi = axios.create({
    baseURL:BASE_URL,
    headers:{"Content-Type": "application/json"}
})

api.interceptors.request.use((config) => {
    const accessToken = localStorage.getItem("access_token");

    if (accessToken) {
        config.headers.Authorization = `Bearer ${accessToken}`
    }
    return config;
},
    (error) => Promise.reject(error)
)

api.interceptors.response.use((response)=>response, async(error) => {
    const originalRequest = error.config

    if(error.response?.status === 401 && originalRequest && !originalRequest._retry && !originalRequest.url?.includes("/token/refresh/")){
        originalRequest._retry = true
        const refreshToken = localStorage.getItem("refresh_token")

        if(!refreshToken){
            localStorage.removeItem("access_token")
            localStorage.removeItem("refresh_token")

            window.location.href = "/login"
            return Promise.reject(error)
        }

        try{
            const response = await refreshApi.post("token/refresh/",{refresh:refreshToken})
            const newAccessToken = response.data.access

            localStorage.setItem("access_token", newAccessToken)

            originalRequest.headers.Authorization = `Bearer ${newAccessToken}`

            return api(originalRequest)
        } 
        catch (refreshError){
            localStorage.removeItem("access_token")
            localStorage.removeItem("refresh_token")

            window.location.href = "/login"
            return Promise.reject(refreshError)
        }
    }
    return Promise.reject(error)
})

export default api;