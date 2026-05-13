import { useState } from "react";
import { useForm } from "react-hook-form";
import { useLocation, useNavigate } from "react-router-dom";

import { AuthFooterLink, AuthShell } from "../../components/auth/AuthShell";
import { Button, FormError, Input } from "../../components/ui";
import { useAuth } from "../../hooks/useAuth";
import { loginSchema, type LoginFormData } from "../../lib/authSchemas";
import { getErrorMessage } from "../../lib/errors";
import { createZodResolver } from "../../lib/forms";

export const LoginPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { login, status } = useAuth();
  const [formError, setFormError] = useState("");
  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register
  } = useForm<LoginFormData>({
    resolver: createZodResolver(loginSchema)
  });
  const isLoading = status === "loading" || isSubmitting;
  const from = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname;

  const onSubmit = handleSubmit(async (payload) => {
    setFormError("");
    try {
      await login(payload);
      navigate(from ?? "/dashboard", { replace: true });
    } catch (error) {
      setFormError(getErrorMessage(error, "Unable to sign in"));
    }
  });

  return (
    <AuthShell
      description="Sign in to manage projects, client feedback, and shared files."
      footer={
        <>
          New to TaskPilot? <AuthFooterLink to="/register">Create an account</AuthFooterLink>
        </>
      }
      title="Welcome back"
    >
      <form className="grid gap-4" onSubmit={onSubmit}>
        <Input
          autoComplete="email"
          error={errors.email?.message}
          label="Email"
          placeholder="you@example.com"
          type="email"
          {...register("email")}
        />
        <Input
          autoComplete="current-password"
          error={errors.password?.message}
          label="Password"
          placeholder="Your password"
          type="password"
          {...register("password")}
        />
        <FormError message={formError} />
        <Button className="w-full" isLoading={isLoading} type="submit">
          Sign in
        </Button>
      </form>
    </AuthShell>
  );
};
