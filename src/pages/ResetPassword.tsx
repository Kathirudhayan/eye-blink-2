import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { Link } from "react-router-dom";

export default function ResetPassword() {
  const { sendPasswordResetOTP, verifyPasswordResetOTP } = useAuth();
  const { toast } = useToast();
  const [step, setStep] = useState<"email" | "otp" | "password">("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSendOTP = async () => {
    if (!email.trim()) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Please enter your email address",
      });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Please enter a valid email address",
      });
      return;
    }

    setLoading(true);
    try {
      await sendPasswordResetOTP(email);
      toast({
        title: "Success",
        description: "OTP sent to your email. Check your inbox.",
      });
      setStep("otp");
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error?.message || "Failed to send OTP",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    if (!otp || otp.length !== 6) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Please enter a valid 6-digit OTP",
      });
      return;
    }

    setLoading(true);
    try {
      await verifyPasswordResetOTP(email, otp, newPassword);
      toast({
        title: "Success",
        description: "OTP verified. Ready to set new password.",
      });
      setStep("password");
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error?.message || "Invalid OTP",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!newPassword || !confirmPassword) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Please enter and confirm your password",
      });
      return;
    }

    if (newPassword.length < 6) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Password must be at least 6 characters",
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Passwords do not match",
      });
      return;
    }

    // Password has already been verified in handleVerifyOTP
    toast({
      title: "Success",
      description: "Password reset successfully. You can now login.",
    });

    // Reset form
    setStep("email");
    setEmail("");
    setOtp("");
    setNewPassword("");
    setConfirmPassword("");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4">
      <Card className="w-full max-w-md bg-slate-800 border-purple-500/20 shadow-xl">
        <CardHeader>
          <CardTitle className="text-2xl text-purple-400">Reset Password</CardTitle>
          <CardDescription>
            {step === "email" && "Enter your email to receive an OTP"}
            {step === "otp" && "Enter the OTP sent to your email"}
            {step === "password" && "Set your new password"}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {step === "email" && (
            <>
              <Input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-slate-700 border-purple-500/30 text-white placeholder:text-slate-400"
                disabled={loading}
              />
              <Button
                onClick={handleSendOTP}
                disabled={loading}
                className="w-full bg-purple-600 hover:bg-purple-700"
              >
                {loading ? "Sending..." : "Send OTP"}
              </Button>
            </>
          )}

          {step === "otp" && (
            <>
              <Input
                type="text"
                placeholder="Enter 6-digit OTP"
                value={otp}
                onChange={(e) => setOtp(e.target.value.slice(0, 6))}
                maxLength={6}
                className="bg-slate-700 border-purple-500/30 text-white placeholder:text-slate-400"
                disabled={loading}
              />
              <Input
                type="password"
                placeholder="New password (min 6 characters)"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="bg-slate-700 border-purple-500/30 text-white placeholder:text-slate-400"
                disabled={loading}
              />
              <Button
                onClick={handleVerifyOTP}
                disabled={loading}
                className="w-full bg-purple-600 hover:bg-purple-700"
              >
                {loading ? "Verifying..." : "Verify OTP"}
              </Button>
              <Button
                onClick={() => setStep("email")}
                variant="outline"
                className="w-full"
                disabled={loading}
              >
                Back
              </Button>
            </>
          )}

          {step === "password" && (
            <>
              <Input
                type="password"
                placeholder="Confirm password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="bg-slate-700 border-purple-500/30 text-white placeholder:text-slate-400"
                disabled={loading}
              />
              <Button
                onClick={handleResetPassword}
                disabled={loading}
                className="w-full bg-purple-600 hover:bg-purple-700"
              >
                {loading ? "Resetting..." : "Reset Password"}
              </Button>
            </>
          )}

          <div className="text-center">
            <Link to="/auth" className="text-sm text-purple-400 hover:text-purple-300">
              Back to Login
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
