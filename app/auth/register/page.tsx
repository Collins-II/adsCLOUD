"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";

/* -----------------------------
   Zod Validation Schema
----------------------------- */
const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  role: z.enum(["publisher", "advertiser"]),
  terms: z.boolean("You must accept terms"),
});

type RegisterForm = z.infer<typeof registerSchema>;

/* -----------------------------
   Password Strength Utility
----------------------------- */
function passwordStrength(pw: string) {
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return score;
}

export default function RegisterPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: { role: "publisher" },
  });

  const password = watch("password") || "";
  const strength = passwordStrength(password);

  async function onSubmit(data: RegisterForm) {
    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) throw new Error("Registration failed");

      const json = await res.json();

      // Redirect based on role
      if (data.role === "publisher") router.push("/onboarding/publisher");
      else router.push("/onboarding/advertiser");
    } catch (err) {
      console.error(err);
      // TODO: show toast/error UI
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/20 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <Card className="rounded-2xl shadow-xl">
          <CardHeader>
            <CardTitle>Create your account</CardTitle>
            <CardDescription>
              Start monetizing or advertising in minutes
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* Name */}
              <div className="space-y-1">
                <Label htmlFor="name">Full name</Label>
                <Input id="name" {...register("name")} />
                {errors.name && (
                  <p className="text-xs text-destructive">{errors.name.message}</p>
                )}
              </div>

              {/* Email */}
              <div className="space-y-1">
                <Label htmlFor="email">Email address</Label>
                <Input id="email" type="email" {...register("email")} />
                {errors.email && (
                  <p className="text-xs text-destructive">{errors.email.message}</p>
                )}
              </div>

              {/* Password */}
              <div className="space-y-1">
                <Label htmlFor="password">Password</Label>
                <Input id="password" type="password" {...register("password")} />
                <Progress
                  value={(strength / 4) * 100}
                  className="h-2 rounded-full mt-1"
                  aria-label={`Password strength: ${strength}/4`}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Strength: {["Weak", "Fair", "Good", "Strong"][strength - 1] || "Too short"}
                </p>
                {errors.password && (
                  <p className="text-xs text-destructive">{errors.password.message}</p>
                )}
              </div>

              {/* Role */}
              <div className="space-y-1">
                <Label htmlFor="role">I am a</Label>
                <Select
                  value={watch("role")}
                  onValueChange={(v) => setValue("role", v as "publisher" | "advertiser")}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="publisher">Publisher</SelectItem>
                    <SelectItem value="advertiser">Advertiser</SelectItem>
                  </SelectContent>
                </Select>
                {errors.role && (
                  <p className="text-xs text-destructive">{errors.role.message}</p>
                )}
              </div>

              {/* Terms */}
              <div className="flex gap-2 items-start">
                <Checkbox id="terms" {...register("terms")} />
                <Label htmlFor="terms" className="text-sm text-muted-foreground">
                  I agree to{" "}
                  <Link href="/terms" className="underline">Terms</Link> and{" "}
                  <Link href="/privacy" className="underline">Privacy</Link>
                </Label>
              </div>
              {errors.terms && (
                <p className="text-xs text-destructive">{errors.terms.message}</p>
              )}

              {/* hCaptcha / Turnstile Placeholder */}
              {/* <Turnstile siteKey={process.env.NEXT_PUBLIC_TURNSTILE!} /> */}

              {/* Submit */}
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Creating account…" : "Create account"}
              </Button>

              {/* Divider */}
              <div className="relative py-3 text-center text-xs text-muted-foreground">
                <span className="bg-background px-2">or</span>
              </div>

              {/* Google OAuth */}
              <Button variant="outline" className="w-full">
                Continue with Google
              </Button>

              {/* Footer */}
              <p className="text-center text-sm mt-4 text-muted-foreground">
                Already have an account?{" "}
                <Link href="/auth/login" className="underline">
                  Log in
                </Link>
              </p>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
