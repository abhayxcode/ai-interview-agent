import { LoadingSpinner } from "@/components/loader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { countryCodes } from "@/data/data";
import useAuth from "@/hooks/useAuth";
import AuthLayout from "@/layout/AuthLayout";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

function LoginPage() {
  const [loginType, setLoginType] = useState<"email-login" | "mobile-login">(
    "email-login"
  );
  // Mobile - otp login
  const [countryCode, setCountryCode] = useState<string>("+91");
  const [mobile, setMobile] = useState("");
  const [otp, setOtp] = useState("");
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [resendTimer, setResendTimer] = useState(15); // Timer in seconds

  // Email - password login
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const { handleLogin, sendLoginOtp, loading, error } = useAuth();

  // On Form submit - login user
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (loginType == "email-login") {
      let success = await handleLogin("email", email, password);

      if (success) {
        setMobile("");
        setPassword("");
      }
    } else {
      let success = await handleLogin(
        "mobile",
        `${countryCode}${mobile!}`,
        otp
      );

      if (success) {
        setCountryCode("+91");
        setMobile("");
        setOtp("");
        setIsOtpSent(false);
      }
    }
  };

  // OTP sending logic here
  const handleSendOtp = async () => {
    await sendLoginOtp(`${countryCode}${mobile!}`);
    setIsOtpSent(true);
    // Reset timer after sending OTP
    setResendTimer(15);
  };

  // Handle OTP Timer Countdown
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isOtpSent && resendTimer > 0) {
      timer = setTimeout(() => setResendTimer((prev) => prev - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [isOtpSent, resendTimer]);

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold">Log in</h2>
        <p className="text-gray-500">
          New to MockGPT?{" "}
          <Link to="/signup" className="text-blue-600 hover:underline">
            Sign up for an account
          </Link>
        </p>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit}>
        <Tabs
          defaultValue={loginType}
          onValueChange={(value) =>
            setLoginType(value as "email-login" | "mobile-login")
          }
        >
          <TabsList className="w-full mb-2">
            <TabsTrigger value="email-login" className="w-full">
              Email
            </TabsTrigger>
            <TabsTrigger value="mobile-login" className="w-full">
              Mobile
            </TabsTrigger>
          </TabsList>
          {/* Sign in using email and password */}
          <TabsContent value="email-login">
            <div className="space-y-2">
              <Input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <Input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </TabsContent>

          {/* Signin using mobile and otp */}
          <TabsContent value="mobile-login">
            <div className="space-y-2">
              <div className="flex gap-2">
                <Select
                  value={countryCode}
                  onValueChange={(e) => setCountryCode(e)}
                >
                  <SelectTrigger className="w-[80px]">
                    <SelectValue placeholder="code">{countryCode}</SelectValue>
                  </SelectTrigger>
                  <SelectContent className="max-h-60">
                    {countryCodes.map((country) => (
                      <SelectItem key={country.code} value={country.code}>
                        {country.code} ({country.country})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input
                  name="mobile"
                  type="tel"
                  placeholder="Mobile Number"
                  value={mobile || ""}
                  onChange={(e) =>
                    setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))
                  }
                />
              </div>
              <div className="flex space-x-2">
                <Input
                  id="otp"
                  type="text"
                  placeholder="Enter OTP"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  required
                  disabled={!isOtpSent}
                />
                <Button
                  type="button"
                  onClick={handleSendOtp}
                  className="bg-neutral-700 hover:bg-neutral-800 text-white"
                  disabled={isOtpSent}
                >
                  {isOtpSent ? "OTP Sent" : "Send OTP"}
                </Button>
              </div>
            </div>
            {/* Resend OTP */}
            {isOtpSent && (
              <div className="pl-2 pt-2">
                <p className="text-sm text-gray-500">
                  Didn't Receive?{" "}
                  <Button
                    type="button"
                    variant={"ghost"}
                    onClick={handleSendOtp}
                    disabled={resendTimer > 0}
                    className="p-0 h-fit text-blue-600 hover:text-blue-600 hover:underline hover:bg-transparent"
                  >
                    Resend OTP
                  </Button>{" "}
                  in {resendTimer} seconds
                </p>
              </div>
            )}
          </TabsContent>
        </Tabs>

        {error && <p className="text-red-500">{error}</p>}
        <Button
          type="submit"
          className="w-full bg-black text-white hover:bg-gray-800"
        >
          {loading ? <LoadingSpinner /> : "Sign in →"}
        </Button>
      </form>

      {/* <div className="relative">
                <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-200" />
                </div>
                <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-white text-gray-500">OR</span>
                </div>
            </div> */}

      {/* <Button variant="outline" className="w-full">
                <img src="/google.svg" alt="Google" className="w-5 h-5 mr-2" />
                Continue with Google
            </Button> */}
    </div>
  );
}

export default AuthLayout()(LoginPage);
