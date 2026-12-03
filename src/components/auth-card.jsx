
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Sparkles, ArrowLeft } from "lucide-react";

import { Button, Field } from "@/components/ui";
import { customerLogin, customerRegister } from "@/lib/auth";

export default function AuthCard({ mode }) {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);

    if (params.get("verified") === "true") {
      setMessage(
        "Your email has been verified successfully. You can now sign in."
      );
    } else if (params.get("registered") === "true") {
      setMessage(
        "Account created successfully. Please check your email for verification."
      );
    }
  }, []);

  const d = {
    login: [
      "WELCOME BACK",
      "Sign in to your account",
      "Manage orders, artwork and invoices.",
    ],
    register: [
      "GET STARTED",
      "Create your account",
      "Set up your customer workspace.",
    ],
    forgot: [
      "ACCOUNT RECOVERY",
      "Reset your password",
      "Enter the email associated with your account.",
    ],
    reset: [
      "NEW PASSWORD",
      "Choose a new password",
      "Use a strong password you haven't used before.",
    ],
  }[mode];

  async function submit(e) {
    e.preventDefault();

    setLoading(true);
    setError("");
    setMessage("");

    const form = e.currentTarget;
    const f = new FormData(form);

    try {
      if (mode === "login") {
        await customerLogin(
          f.get("email"),
          f.get("password")
        );

        router.replace("/account");
        router.refresh();
      }

      else if (mode === "register") {
        const data = await customerRegister({
          fullName: f.get("fullName"),
          phone: f.get("phone"),
          email: f.get("email"),
          password: f.get("password"),
        });

        // If email confirmation is enabled,
        // Supabase normally returns no active session.
        if (!data.session) {
          setMessage(
            "Registration successful! We've sent a verification link to your email address. Please check your inbox and click the link to verify your account before signing in."
          );

          form.reset();
        } else {
          router.replace("/account");
          router.refresh();
        }
      }

      else if (mode === "forgot") {
        const { createSupabaseBrowserClient } =
          await import("@/lib/supabase/client");

        const supabase = createSupabaseBrowserClient();

        const { error } = await supabase.auth.resetPasswordForEmail(
          f.get("email"),
          {
            redirectTo: `${window.location.origin}/reset-password`,
          }
        );

        if (error) throw error;

        setMessage(
          "Password reset link sent. Please check your inbox."
        );
      }

      else if (mode === "reset") {
        const password = f.get("password");
        const confirm = f.get("confirmPassword");

        if (password !== confirm) {
          throw new Error("Passwords do not match.");
        }

        const { createSupabaseBrowserClient } =
          await import("@/lib/supabase/client");

        const supabase = createSupabaseBrowserClient();

        const { error } = await supabase.auth.updateUser({
          password,
        });

        if (error) throw error;

        setMessage("Password updated. You can sign in now.");

        router.replace("/login");
        router.refresh();
      }
    } catch (e) {
      setError(e.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">

      {/* LEFT SECTION */}
      <div className="flex flex-col justify-between bg-[#171c16] p-8 text-white sm:p-14">

        <Link href="/" className="flex items-center gap-3">
          <span className="rounded-xl bg-[#d8ff67] p-2 text-[#171c16]">
            <Sparkles />
          </span>

          <b className="text-sm tracking-wider">
            DIGITAL HEROES
          </b>
        </Link>

        <div className="my-16 max-w-lg">
          <p className="text-xs font-bold tracking-[.2em] text-[#d8ff67]">
            PRINT WITHOUT LIMITS
          </p>

          <h1 className="mt-5 text-5xl font-extrabold leading-tight">
            Your ideas.
            <br />
            <span className="text-[#d8ff67]">
              Made tangible.
            </span>
          </h1>

          <p className="mt-5 text-sm leading-7 text-white/55">
            Manage print projects, approve artwork and bring
            your brand to life.
          </p>
        </div>

        <p className="text-xs text-white/35">
          © 2026 Digital Heroes
        </p>
      </div>

      {/* RIGHT SECTION */}
      <div className="flex items-center justify-center p-5">

        <div className="w-full max-w-md">

          <Link
            href="/"
            className="mb-8 inline-flex items-center gap-2 text-xs text-gray-500"
          >
            <ArrowLeft size={14} />
            Back to store
          </Link>

          <div className="rounded-[26px] border border-[#e6e8e1] bg-white p-8">

            <p className="text-xs font-bold tracking-widest text-[#78933a]">
              {d[0]}
            </p>

            <h2 className="mt-2 text-2xl font-extrabold">
              {d[1]}
            </h2>

            <p className="mt-2 mb-6 text-sm text-gray-500">
              {d[2]}
            </p>

            <form
              className="space-y-4"
              onSubmit={submit}
            >

              {mode === "register" && (
                <>
                  <Field
                    label="Full name"
                    name="fullName"
                    placeholder="Your name"
                    required
                  />

                  <Field
                    label="Phone number"
                    name="phone"
                    type="tel"
                    placeholder="Your phone number"
                    required
                  />
                </>
              )}

              {mode !== "reset" && (
                <Field
                  label="Email address"
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  required
                />
              )}

              {["login", "register", "reset"].includes(mode) && (
                <Field
                  label="Password"
                  name="password"
                  type="password"
                  placeholder="Enter password"
                  minLength={6}
                  required
                />
              )}

              {mode === "reset" && (
                <Field
                  label="Confirm password"
                  name="confirmPassword"
                  type="password"
                  placeholder="Confirm password"
                  required
                />
              )}

              {mode === "login" && (
                <div className="text-right">
                  <Link
                    href="/forgot-password"
                    className="text-xs font-bold text-[#708e2f]"
                  >
                    Forgot password?
                  </Link>
                </div>
              )}

              {error && (
                <p className="rounded-lg bg-red-50 p-3 text-xs text-red-600">
                  {error}
                </p>
              )}

              {message && (
                <p className="rounded-lg bg-green-50 p-3 text-xs leading-6 text-green-700">
                  {message}
                </p>
              )}

              <Button
                className="w-full"
                type="submit"
                disabled={loading}
              >
                {loading
                  ? "Please wait..."
                  : mode === "login"
                  ? "Sign in"
                  : mode === "register"
                  ? "Create account"
                  : mode === "forgot"
                  ? "Send reset link"
                  : "Update password"}
              </Button>

            </form>

            <p className="mt-6 text-center text-xs text-gray-500">

              {mode === "login"
                ? "New to Digital Heroes? "
                : mode === "register"
                ? "Already have an account? "
                : ""}

              {mode === "login" ? (
                <Link
                  className="font-bold text-[#708e2f]"
                  href="/register"
                >
                  Create account
                </Link>
              ) : mode === "register" ? (
                <Link
                  className="font-bold text-[#708e2f]"
                  href="/login"
                >
                  Sign in
                </Link>
              ) : (
                <Link
                  className="font-bold text-[#708e2f]"
                  href="/login"
                >
                  Back to sign in
                </Link>
              )}

            </p>

          </div>
        </div>
      </div>
    </div>
  );
}
