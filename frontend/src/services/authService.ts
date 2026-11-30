import type { AuthResponse, LoginRequest, LoginResponse, RegisterRequest, RegisterResponse } from "../types/auth";
import api from "./api";

export const registerUser = async (data:RegisterRequest):Promise<RegisterResponse> => {
    const response = await api.post<RegisterResponse>("users/register/",data)
    return response.data
}

export const loginUser = async (data:LoginRequest):Promise<LoginResponse> => {
    const response = await api.post<LoginResponse>("token/", data)
    return response.data
}

export const googleLoginUser = async(credential:string):Promise<AuthResponse>=>{
    const response = await api.post<AuthResponse>("users/google/",{credential,})
    return response.data
}