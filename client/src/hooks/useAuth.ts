import UserAPI from "@/api/UserAPI";
import { useAuthContext } from "@/context/AuthContext";
import { AxiosError } from "axios";
import { useState } from "react";

const useAuth = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const { login, logout } = useAuthContext();

  // Handle email/mobile login API Request
  const handleLogin = async (
    type: "email" | "mobile",
    email_mobile: string,
    password_otp: string
  ) => {
    setLoading(true);
    setError(null);
    try {
      const response = await UserAPI.signin(type, email_mobile, password_otp);
      if (response.status == 200) {
        login(response.data.user);
      }
      return response.status;
    } catch (err: unknown) {
      let error;
      if (err instanceof AxiosError) {
        error = err.response?.data?.message;
      } else {
        error = "Login failed";
      }
      // toast({
      //     description: error,
      //     variant: 'destructive',
      // })
      setError(error);
    } finally {
      setLoading(false);
    }
  };

  // Send OTP for mobile login
  const sendLoginOtp = async (mobile: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await UserAPI.sendLoginOtp(mobile);

      if (response.status == 200) {
        return response.data;
      }
    } catch (err: unknown) {
      let error;
      if (err instanceof AxiosError) {
        error = err.response?.data?.message;
      } else {
        error = "Failed to send OTP";
      }
      // toast({
      //     description: error,
      //     variant: 'destructive',
      // })
      setError(error);
    } finally {
      setLoading(false);
    }
  };

  // Handle Register/Signup API Request
  const handleRegister = async ({
    name,
    email,
    password,
    mobile,
  }: {
    name: string;
    email: string;
    password: string;
    mobile: string;
  }) => {
    setLoading(true);
    setError(null);
    try {
      const response = await UserAPI.signup(name, email, password, mobile);
      // toast({
      //     description: 'Registration Successful',
      //     className: 'bg-green-500 text-white',
      // })
      return response.status;
    } catch (err: unknown) {
      let error;
      if (err instanceof AxiosError) {
        error = err.response?.data?.message;
      } else {
        error = "Registeration failed";
      }
      // toast({
      //     description: error,
      //     variant: 'destructive',
      // })
      setError(error);
    } finally {
      setLoading(false);
    }
  };

  // Verify Mobile number
  const verifyMobileNumber = async (mobile: string, otp: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await UserAPI.verifyMobile(mobile, otp);

      if (response.status == 200) {
        return response.data;
      } else {
        false;
      }
    } catch (err: unknown) {
      let error;
      if (err instanceof AxiosError) {
        error = err.response?.data?.message;
      } else {
        error = "Invalid OTP";
      }
      // toast({
      //     description: error,
      //     variant: 'destructive',
      // })
      setError(error);
    } finally {
      setLoading(false);
    }
  };

  // Handle Logout API Request
  const handleLogout = async () => {
    setLoading(true);
    try {
      const response = await UserAPI.logout();
      if (response.status == 200) {
        logout(); // removing user state
      }
    } catch (err: unknown) {
      let error;
      if (err instanceof AxiosError) {
        error = err.response?.data?.message;
      } else {
        error = "Registration Failed";
      }

      setError(error);
    } finally {
      setLoading(false);
    }
  };

  return {
    handleLogin,
    sendLoginOtp,
    handleRegister,
    verifyMobileNumber,
    handleLogout,
    loading,
    error,
  };
};

export default useAuth;
