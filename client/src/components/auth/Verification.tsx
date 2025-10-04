import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";

import { useNavigate } from "react-router-dom";
import { REGEXP_ONLY_DIGITS } from "input-otp";
import useAuth from "@/hooks/useAuth";
import { LoadingSpinner } from "../loader";

export default function VerifyPage({ mobile }: { mobile: string }) {
  // States
  const [otp, setOtp] = useState("");
  const [error, setError] = useState<string>("");

  // hooks
  const navigate = useNavigate();
  const { verifyMobileNumber, error: axiosError, loading } = useAuth();

  // Handle otp verification on signup
  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();

    if (otp.length !== 6) {
      setError("Enter Valid OTP");
      return;
    }

    // verification api call
    const success = await verifyMobileNumber(mobile, otp);

    // If verification is successful, proceed to login
    if (success) {
      navigate("/login");
    }
  };

  return (
    <div className="text-black space-y-2">
      <div className="space-y-2 ">
        <h2 className="text-2xl font-bold">Verify Your Account</h2>
        <p className="text-gray-400">
          We've sent verification codes to your email and mobile.
        </p>
      </div>
      <form onSubmit={handleVerify} className="flex gap-5">
        <InputOTP
          maxLength={6}
          pattern={REGEXP_ONLY_DIGITS}
          onChange={(e) => {
            setOtp(e);
            setError("");
          }}
        >
          <InputOTPGroup>
            <InputOTPSlot index={0} />
            <InputOTPSlot index={1} />
            <InputOTPSlot index={2} />
            <InputOTPSlot index={3} />
            <InputOTPSlot index={4} />
            <InputOTPSlot index={5} />
          </InputOTPGroup>
        </InputOTP>

        <Button
          type="submit"
          className="bg-black text-white hover:bg-gray-800"
          disabled={loading}
        >
          {loading ? <LoadingSpinner /> : "Verify"}
        </Button>
      </form>
      {(error || axiosError) && (
        <p className="text-sm text-red-400 pl-2">{error || axiosError}</p>
      )}
    </div>
  );
}
