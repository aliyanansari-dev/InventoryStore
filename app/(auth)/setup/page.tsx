"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "sonner";
import { Loader2, Lock, Mail, ShieldCheck, Store, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const setupSchema = z
  .object({
    name: z.string().min(1, "Name is required"),
    email: z.string().email("Please enter a valid email address"),
    password: z.string().min(12, "Password must be at least 12 characters"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type SetupFormValues = z.infer<typeof setupSchema>;
type SetupState = "loading" | "available" | "complete" | "unavailable";

export default function SetupPage() {
  const router = useRouter();
  const [state, setState] = useState<SetupState>("loading");
  const [isLoading, setIsLoading] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SetupFormValues>({ resolver: zodResolver(setupSchema) });

  useEffect(() => {
    fetch("/api/setup", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => setState(data.state ?? "unavailable"))
      .catch(() => setState("unavailable"));
  }, []);

  const onSubmit = async (values: SetupFormValues) => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.name,
          email: values.email,
          password: values.password,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error || "Could not create the admin account.");
        if (res.status === 403) setState("complete");
        setIsLoading(false);
        return;
      }
      toast.success("Admin account created. Sign in to continue.");
      router.push("/login");
    } catch {
      toast.error("Could not create the admin account. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#0A0F1C] text-slate-100 p-6 relative overflow-hidden">
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-emerald-600/10 blur-[130px] pointer-events-none" />
      <div className="w-full max-w-md space-y-6 relative z-10">
        <div className="flex items-center justify-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center text-white">
            <Store className="h-5 w-5" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-white">
            MiniMart <span className="text-emerald-400 font-mono text-xs">POS</span>
          </h1>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#131B2E]/90 backdrop-blur-xl p-8 shadow-2xl space-y-6">
          <div>
            <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
              <ShieldCheck className="h-6 w-6 text-emerald-400" /> Create admin account
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              First-run setup only. This works once, while the database has no staff users.
            </p>
          </div>

          {state === "loading" && (
            <p className="flex items-center gap-2 text-sm text-slate-300">
              <Loader2 className="h-4 w-4 animate-spin" /> Checking setup status...
            </p>
          )}

          {state === "complete" && (
            <div className="space-y-4">
              <p className="text-sm text-slate-300">
                Setup is already complete. An admin account already exists.
              </p>
              <a href="/login" className="flex w-full h-11 items-center justify-center rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm">
                Go to sign in
              </a>
            </div>
          )}

          {state === "unavailable" && (
            <p className="text-sm text-red-300">
              Database unavailable. Setup cannot run until MongoDB is connected.
            </p>
          )}

          {state === "available" && (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="name">Name</Label>
                <div className="relative">
                  <User className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <Input id="name" placeholder="Your name" className="pl-10 h-11 bg-[#0A0F1C]/80 border-white/10 text-white" {...register("name")} />
                </div>
                {errors.name && <p className="text-xs text-red-400">{errors.name.message}</p>}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="email">Email Address</Label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <Input id="email" type="email" placeholder="you@example.com" className="pl-10 h-11 bg-[#0A0F1C]/80 border-white/10 text-white" {...register("email")} />
                </div>
                {errors.email && <p className="text-xs text-red-400">{errors.email.message}</p>}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <Input id="password" type="password" placeholder="At least 12 characters" className="pl-10 h-11 bg-[#0A0F1C]/80 border-white/10 text-white" {...register("password")} />
                </div>
                {errors.password && <p className="text-xs text-red-400">{errors.password.message}</p>}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="confirmPassword">Confirm Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <Input id="confirmPassword" type="password" placeholder="Repeat your password" className="pl-10 h-11 bg-[#0A0F1C]/80 border-white/10 text-white" {...register("confirmPassword")} />
                </div>
                {errors.confirmPassword && <p className="text-xs text-red-400">{errors.confirmPassword.message}</p>}
              </div>

              <Button type="submit" disabled={isLoading} className="w-full h-11 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm">
                {isLoading ? (
                  <span className="flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /> Creating admin...</span>
                ) : (
                  "Create admin account"
                )}
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
