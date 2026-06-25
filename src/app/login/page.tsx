"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { loginSchema, type LoginInput } from "@/lib/validations";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) });

  async function onSubmit(values: LoginInput) {
    setServerError(null);
    const result = await signIn("credentials", {
      ...values,
      redirect: false,
    });

    if (result?.error) {
      setServerError("Incorrect email or password.");
      return;
    }

    router.push(searchParams.get("callbackUrl") ?? "/");
  }

  return (
    <div className="mx-auto flex max-w-sm flex-col gap-6 py-10">
      <h1 className="font-display text-2xl text-ink">Sign in</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1.5">
          <span className="font-body text-sm text-moss-700">Email</span>
          <input
            type="email"
            {...register("email")}
            className="rounded-md border border-moss-300 px-3 py-2 font-body text-sm focus:border-moss-500"
          />
          {errors.email && (
            <span className="font-body text-xs text-rose-700">{errors.email.message}</span>
          )}
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-body text-sm text-moss-700">Password</span>
          <input
            type="password"
            {...register("password")}
            className="rounded-md border border-moss-300 px-3 py-2 font-body text-sm focus:border-moss-500"
          />
          {errors.password && (
            <span className="font-body text-xs text-rose-700">
              {errors.password.message}
            </span>
          )}
        </label>

        {serverError && <p className="font-body text-sm text-rose-700">{serverError}</p>}

        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-full bg-ink px-6 py-2.5 font-body text-sm font-medium text-paper hover:bg-moss-700 disabled:opacity-60"
        >
          {isSubmitting ? "Signing in…" : "Sign in"}
        </button>
      </form>

      <p className="font-body text-sm text-moss-700">
        No account yet?{" "}
        <Link href="/register" className="text-ink underline">
          Register
        </Link>
      </p>
    </div>
  );
}
