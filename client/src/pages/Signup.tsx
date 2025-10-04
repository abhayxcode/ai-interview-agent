import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AuthLayout from "@/layout/AuthLayout";
import { Input } from "@/components/ui/input";
import useAuth from "@/hooks/useAuth";
import { LoadingSpinner } from "@/components/loader";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { countryCodes } from "@/data/data";
import VerifyPage from "@/components/auth/Verification";
import { Progress } from "@/components/ui/progress";

// Check password strength
const checkPasswordStrength = (
  password: string
): { strength: number; label: string } => {
  const strongRegex =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*])(?=.{8,})/;
  const mediumRegex =
    /^(((?=.*[a-z])(?=.*[A-Z]))|((?=.*[a-z])(?=.*[0-9]))|((?=.*[A-Z])(?=.*[0-9])))(?=.{6,})/;

  if (strongRegex.test(password)) {
    return { strength: 100, label: "Strong" };
  } else if (mediumRegex.test(password)) {
    return { strength: 50, label: "Medium" };
  } else {
    return { strength: 25, label: "Weak" };
  }
};

function SignUpPage() {
  const [role, setRole] = useState<"recruiter" | "jobseeker" | "">("");
  const [signupStep, setSignupStep] = useState<1 | 2 | 3>(1);
  return (
    <>
      {signupStep === 1 && (
        <div className="space-y-6">
          <div className="space-y-2">
            <h2 className="text-2xl font-bold">Sign up</h2>
            <p className="text-gray-500">
              Already have an account?{" "}
              <Link to="/login" className="text-blue-600 hover:underline">
                Log in
              </Link>
            </p>
          </div>

          <RadioGroup
            value={role}
            onValueChange={(value: "recruiter" | "jobseeker" | "") =>
              setRole(value)
            }
            className="space-y-3"
          >
            {/* <div className="flex items-center space-x-2 border rounded-lg p-4">
                        <RadioGroupItem value="recruiter" id="recruiter" />
                        <Label htmlFor="recruiter">I'm Recruiter</Label>
                    </div> */}
            <div className="flex items-center space-x-2 border rounded-lg p-4">
              <RadioGroupItem value="jobseeker" id="jobseeker" />
              <Label htmlFor="jobseeker">I'm Job Seeker</Label>
            </div>
          </RadioGroup>

          <Button
            className="w-full bg-black text-white hover:bg-gray-800"
            onClick={() => setSignupStep(2)}
            disabled={!role}
          >
            Continue →
          </Button>
        </div>
      )}
      {(signupStep === 2 || signupStep === 3) && (
        <SignupForm signupStep={signupStep} setSignupStep={setSignupStep} />
      )}
    </>
  );
}

export default AuthLayout()(SignUpPage);

function SignupForm({
  signupStep,
  setSignupStep,
}: {
  signupStep: 1 | 2 | 3;
  setSignupStep: React.Dispatch<React.SetStateAction<1 | 2 | 3>>;
}) {
  const [firstName, setFirstName] = useState<string | null>(null);
  const [lastName, setLastName] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [countryCode, setCountryCode] = useState<string>("+91");
  const [mobile, setMobile] = useState<string | null>(null);
  const [password, setPassword] = useState<string | null>(null);
  const [confirmPassword, setConfirmPassword] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [passwordStrength, setPasswordStrength] = useState({
    strength: 0,
    label: "",
  });

  const { handleRegister, loading, error } = useAuth();

  const validateForm = () => {
    if (
      !firstName ||
      !lastName ||
      !email ||
      !password ||
      !confirmPassword ||
      !mobile
    ) {
      return "All fields are required.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return "Invalid email format.";
    }
    if (password.length < 6) {
      return "Password must be at least 6 characters long.";
    }
    if (password !== confirmPassword) {
      return "Passwords do not match.";
    }
    if (mobile.length !== 10) {
      return "Invalid Mobile Number.";
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validateForm();
    if (validationError) {
      setFormError(validationError);
      return;
    }

    const success = await handleRegister({
      name: `${firstName} ${lastName}`,
      email: email!,
      password: password!,
      mobile: `${countryCode}${mobile!}`,
    });

    if (success) {
      setFormError(null);
      setSignupStep(3);
    } else {
      setFormError(error || "Something went wrong. Please try again.");
    }
  };

  useEffect(() => {
    setFormError(error);
  }, [error]);

  return (
    <>
      {signupStep === 2 && (
        <form className="space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold">Sign up</h2>
            <p className="text-gray-500">
              Already have an account?{" "}
              <Link to="/login" className="text-blue-600 hover:underline">
                Log in
              </Link>
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              name="firstName"
              placeholder="First Name"
              value={firstName || ""}
              onChange={(e) => setFirstName(e.target.value)}
            />
            <Input
              name="lastName"
              placeholder="Last Name"
              value={lastName || ""}
              onChange={(e) => setLastName(e.target.value)}
            />
          </div>

          <Input
            name="email"
            type="email"
            placeholder="Email Address"
            value={email || ""}
            onChange={(e) => setEmail(e.target.value)}
          />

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

          <div className="space-y-3">
            <Input
              name="password"
              type="password"
              placeholder="Password"
              value={password || ""}
              onChange={(e) => {
                setPassword(e.target.value);
                setPasswordStrength(checkPasswordStrength(e.target.value));
              }}
            />
            {password && (
              <div className="space-y-1">
                <Progress
                  value={passwordStrength.strength}
                  className="h-1"
                  style={{
                    background:
                      passwordStrength.strength <= 25
                        ? "#ef4444"
                        : passwordStrength.strength <= 50
                        ? "#eab308"
                        : "#22c55e",
                  }}
                />
                <p
                  className={`text-xs ${
                    passwordStrength.strength <= 25
                      ? "text-red-500"
                      : passwordStrength.strength <= 50
                      ? "text-yellow-500"
                      : "text-green-500"
                  }`}
                >
                  Password strength: {passwordStrength.label}
                </p>
              </div>
            )}
          </div>

          <Input
            name="confirmPassword"
            type="password"
            placeholder="Re Enter Password"
            value={confirmPassword || ""}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />

          {formError && <p className="text-red-500 text-sm">{formError}</p>}

          <div className="flex gap-4">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => setSignupStep(1)}
              disabled={loading}
            >
              Back
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-black text-white hover:bg-gray-800"
              disabled={loading}
            >
              {loading ? <LoadingSpinner /> : "Continue →"}
            </Button>
          </div>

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
        </form>
      )}
      {signupStep === 3 && <VerifyPage mobile={`${countryCode}${mobile!}`!} />}
    </>
  );
}
