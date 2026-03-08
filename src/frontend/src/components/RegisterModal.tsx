import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Info,
  Loader2,
  Mail,
  Phone,
  RefreshCw,
  User,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import type { PatientInfo } from "../context/PatientContext";
import { usePatient } from "../context/PatientContext";
import { useRegisterPatient, useRequestOTP } from "../hooks/useQueries";

type ContactMode = "mobile" | "email";
type Step = "details" | "otp" | "success";

export function RegisterModal() {
  const { isRegisterModalOpen, closeRegisterModal, setPatient } = usePatient();

  const [step, setStep] = useState<Step>("details");
  const [contactMode, setContactMode] = useState<ContactMode>("mobile");
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [otp, setOtp] = useState("");
  const [receivedOtp, setReceivedOtp] = useState<string | null>(null);

  const requestOTP = useRequestOTP();
  const registerPatient = useRegisterPatient();

  const formRef = useRef<HTMLFormElement>(null);

  const isValidContact =
    contactMode === "mobile"
      ? /^[6-9]\d{9}$/.test(contact)
      : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);

  const handleSendOtp = async () => {
    if (!name.trim()) {
      toast.error("Please enter your full name");
      return;
    }
    if (!isValidContact) {
      toast.error(
        contactMode === "mobile"
          ? "Enter a valid 10-digit Indian mobile number"
          : "Enter a valid email address",
      );
      return;
    }

    try {
      const otpCode = await requestOTP.mutateAsync(contact);
      setReceivedOtp(otpCode);
      setStep("otp");
      toast.success("OTP sent successfully!");
    } catch {
      toast.error("Failed to send OTP. Please try again.");
    }
  };

  const handleVerify = async () => {
    if (otp.length !== 6) {
      toast.error("Please enter the complete 6-digit OTP");
      return;
    }

    try {
      const success = await registerPatient.mutateAsync({
        name: name.trim(),
        contact,
        otpCode: otp,
      });

      if (!success) {
        toast.error("Invalid OTP. Please try again.");
        return;
      }

      const info: PatientInfo = {
        name: name.trim(),
        contact,
        registeredAt: new Date().toISOString(),
      };
      setPatient(info);
      setStep("success");
    } catch {
      toast.error("Verification failed. Please try again.");
    }
  };

  const handleResendOtp = async () => {
    try {
      const otpCode = await requestOTP.mutateAsync(contact);
      setReceivedOtp(otpCode);
      setOtp("");
      toast.success("OTP resent successfully!");
    } catch {
      toast.error("Failed to resend OTP. Please try again.");
    }
  };

  const handleClose = () => {
    closeRegisterModal();
    // Reset after a brief delay so the transition is smooth
    setTimeout(() => {
      setStep("details");
      setOtp("");
      setReceivedOtp(null);
    }, 300);
  };

  const handleSuccess = () => {
    handleClose();
  };

  return (
    <Dialog
      open={isRegisterModalOpen}
      onOpenChange={(open) => !open && handleClose()}
    >
      <DialogContent
        className="sm:max-w-md overflow-hidden"
        data-ocid="register.dialog"
      >
        {/* Teal accent top bar */}
        <div className="absolute top-0 left-0 right-0 h-1 gradient-card-teal" />

        <DialogHeader className="pt-2">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-8 h-8 rounded-lg gradient-card-teal flex items-center justify-center">
              <Activity className="h-4 w-4 text-white" />
            </div>
            <span className="font-display font-bold text-base text-primary">
              HealthBook
            </span>
          </div>
          <DialogTitle className="font-display text-xl">
            {step === "details" && "Register to Book Appointments"}
            {step === "otp" && "Verify Your Identity"}
            {step === "success" && "Registration Complete"}
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            {step === "details" &&
              "Enter your details to get started. We'll send an OTP to verify."}
            {step === "otp" &&
              `OTP sent to ${contact}. Check your ${contactMode === "mobile" ? "SMS" : "inbox"}.`}
            {step === "success" &&
              "You're all set! Start booking hospital appointments."}
          </DialogDescription>
        </DialogHeader>

        <AnimatePresence mode="wait">
          {step === "details" && (
            <motion.div
              key="details"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
            >
              <form
                ref={formRef}
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleSendOtp();
                }}
                className="space-y-4 mt-2"
              >
                {/* Full Name */}
                <div className="space-y-2">
                  <Label
                    htmlFor="reg-name"
                    className="text-sm font-medium flex items-center gap-1.5"
                  >
                    <User className="h-3.5 w-3.5 text-muted-foreground" />
                    Full Name <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="reg-name"
                    placeholder="Enter your full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoComplete="name"
                    data-ocid="register.input"
                    required
                  />
                </div>

                {/* Contact Mode Toggle */}
                <div className="space-y-2">
                  <Label className="text-sm font-medium">
                    Contact Method <span className="text-destructive">*</span>
                  </Label>
                  <Tabs
                    value={contactMode}
                    onValueChange={(v) => {
                      setContactMode(v as ContactMode);
                      setContact("");
                    }}
                  >
                    <TabsList className="w-full h-9">
                      <TabsTrigger
                        value="mobile"
                        className="flex-1 text-xs"
                        data-ocid="register.tab"
                      >
                        <Phone className="h-3.5 w-3.5 mr-1.5" />
                        Mobile Number
                      </TabsTrigger>
                      <TabsTrigger
                        value="email"
                        className="flex-1 text-xs"
                        data-ocid="register.tab"
                      >
                        <Mail className="h-3.5 w-3.5 mr-1.5" />
                        Email Address
                      </TabsTrigger>
                    </TabsList>
                  </Tabs>

                  {/* Mobile Input */}
                  {contactMode === "mobile" && (
                    <div className="flex gap-2">
                      <div className="flex items-center px-3 rounded-md border border-input bg-muted text-sm text-muted-foreground shrink-0 h-9">
                        +91
                      </div>
                      <Input
                        placeholder="10-digit mobile number"
                        value={contact}
                        onChange={(e) =>
                          setContact(
                            e.target.value.replace(/\D/g, "").slice(0, 10),
                          )
                        }
                        inputMode="numeric"
                        autoComplete="tel"
                        data-ocid="register.input"
                        className="flex-1"
                      />
                    </div>
                  )}

                  {/* Email Input */}
                  {contactMode === "email" && (
                    <Input
                      type="email"
                      placeholder="your@email.com"
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      autoComplete="email"
                      data-ocid="register.input"
                    />
                  )}
                </div>

                {/* Demo mode note */}
                <div className="flex items-start gap-2 p-3 rounded-lg bg-secondary/60 border border-border text-xs text-muted-foreground">
                  <Info className="h-3.5 w-3.5 shrink-0 mt-0.5 text-primary" />
                  <span>
                    <strong className="text-foreground">Demo mode:</strong> The
                    OTP will be displayed on screen after sending so you can
                    copy it.
                  </span>
                </div>

                <Button
                  type="submit"
                  disabled={
                    requestOTP.isPending || !name.trim() || !isValidContact
                  }
                  className="w-full gradient-card-teal text-white border-0 hover:opacity-90 font-semibold h-11"
                  data-ocid="register.primary_button"
                >
                  {requestOTP.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Sending OTP...
                    </>
                  ) : (
                    <>
                      Send OTP
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </>
                  )}
                </Button>

                <Button
                  type="button"
                  variant="ghost"
                  onClick={handleClose}
                  className="w-full text-muted-foreground hover:text-foreground text-sm"
                  data-ocid="register.cancel_button"
                >
                  Browse without registering
                </Button>
              </form>
            </motion.div>
          )}

          {step === "otp" && (
            <motion.div
              key="otp"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
            >
              <div className="space-y-5 mt-2">
                {/* Demo OTP display */}
                {receivedOtp && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="p-4 rounded-xl bg-primary/8 border border-primary/25 text-center"
                  >
                    <p className="text-xs text-muted-foreground mb-1">
                      Demo OTP (copy this):
                    </p>
                    <button
                      type="button"
                      className="font-display font-bold text-3xl text-primary tracking-widest cursor-pointer select-all bg-transparent border-0 p-0"
                      onClick={() => {
                        void navigator.clipboard.writeText(receivedOtp);
                        setOtp(receivedOtp);
                        toast.success("OTP copied and filled!");
                      }}
                      title="Click to copy and fill"
                    >
                      {receivedOtp}
                    </button>
                    <p className="text-xs text-muted-foreground mt-1.5">
                      Click to auto-fill
                    </p>
                  </motion.div>
                )}

                {/* OTP Input */}
                <div className="space-y-2">
                  <Label className="text-sm font-medium">
                    Enter 6-digit OTP
                  </Label>
                  <div className="flex justify-center py-1">
                    <InputOTP
                      maxLength={6}
                      value={otp}
                      onChange={setOtp}
                      data-ocid="register.input"
                    >
                      <InputOTPGroup>
                        <InputOTPSlot index={0} className="h-11 w-11 text-lg" />
                        <InputOTPSlot index={1} className="h-11 w-11 text-lg" />
                        <InputOTPSlot index={2} className="h-11 w-11 text-lg" />
                        <InputOTPSlot index={3} className="h-11 w-11 text-lg" />
                        <InputOTPSlot index={4} className="h-11 w-11 text-lg" />
                        <InputOTPSlot index={5} className="h-11 w-11 text-lg" />
                      </InputOTPGroup>
                    </InputOTP>
                  </div>
                </div>

                <Button
                  onClick={() => void handleVerify()}
                  disabled={registerPatient.isPending || otp.length !== 6}
                  className="w-full gradient-card-teal text-white border-0 hover:opacity-90 font-semibold h-11"
                  data-ocid="register.confirm_button"
                >
                  {registerPatient.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Verifying...
                    </>
                  ) : (
                    "Verify & Register"
                  )}
                </Button>

                {/* Resend + back */}
                <div className="flex items-center justify-between text-sm">
                  <button
                    type="button"
                    onClick={() => setStep("details")}
                    className="text-muted-foreground hover:text-foreground transition-colors"
                    data-ocid="register.secondary_button"
                  >
                    ← Change contact
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleResendOtp()}
                    disabled={requestOTP.isPending}
                    className="flex items-center gap-1.5 text-primary hover:text-primary/80 transition-colors font-medium"
                    data-ocid="register.button"
                  >
                    {requestOTP.isPending ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <RefreshCw className="h-3.5 w-3.5" />
                    )}
                    Resend OTP
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {step === "success" && (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3 }}
            >
              <div className="flex flex-col items-center text-center space-y-5 py-4 mt-2">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{
                    delay: 0.1,
                    type: "spring",
                    stiffness: 260,
                    damping: 20,
                  }}
                  className="w-20 h-20 rounded-full bg-green-50 border-2 border-green-200 flex items-center justify-center"
                >
                  <CheckCircle2 className="h-10 w-10 text-green-600" />
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  <h3 className="font-display font-bold text-xl text-foreground">
                    Welcome, {name}! 🎉
                  </h3>
                  <p className="text-muted-foreground text-sm mt-1.5 max-w-xs">
                    You're registered and ready to book appointments at any
                    hospital across India.
                  </p>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="w-full"
                >
                  <Button
                    onClick={handleSuccess}
                    className="w-full gradient-card-teal text-white border-0 hover:opacity-90 font-semibold h-11"
                    data-ocid="register.primary_button"
                  >
                    Start Booking
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}
