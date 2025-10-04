import api from "./configs/axiosConfigs";

const UserAPI = {
  signup: async (
    name: string,
    email: string,
    password: string,
    mobile: string
  ) => {
    const response = await api.request({
      url: "/signup",
      method: "POST",
      data: {
        name,
        email,
        password,
        mobile,
      },
    });
    return response;
  },
  verifyMobile: async (mobile: string, otp: string) => {
    const response = await api.request({
      url: "/verify-mobile",
      method: "POST",
      data: {
        mobile,
        otp,
      },
    });
    return response;
  },
  signin: async (
    type: "email" | "mobile",
    email_mobile: string,
    password_otp: string
  ) => {
    const response = await api.request({
      url: "/signin",
      method: "POST",
      data: {
        type,
        email_mobile,
        password_otp,
      },
      withCredentials: true,
    });
    return response;
  },
  sendLoginOtp: async (mobile: string) => {
    const response = await api.request({
      url: "/sendloginotp",
      method: "POST",
      data: {
        mobile,
      },
      withCredentials: true,
    });
    return response;
  },
  verifyMe: async () => {
    const response = await api.request({
      url: "/me",
      method: "GET",
      withCredentials: true,
    });
    return response;
  },
  logout: async () => {
    const response = await api.request({
      url: "/logout",
      method: "GET",
      withCredentials: true,
    });
    return response;
  },
};

export default UserAPI;
