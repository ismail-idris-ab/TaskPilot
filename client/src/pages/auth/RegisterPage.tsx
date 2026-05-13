import { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";

import { AuthFooterLink, AuthShell } from "../../components/auth/AuthShell";
import { Button, FormError, Input } from "../../components/ui";
import { useAuth } from "../../hooks/useAuth";
import { registerSchema, type RegisterFormData } from "../../lib/authSchemas";
import { getErrorMessage } from "../../lib/errors";
import { createZodResolver } from "../../lib/forms";

export const RegisterPage = () => {
  const navigate = useNavigate();
  const { register: registerAccount, status } = useAuth();
  const [formError, setFormError] = useState("");
  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register
  } = useForm<RegisterFormData>({
    resolver: createZodResolver(registerSchema)
  });
  const isLoading = status === "loading" || isSubmitting;

  const onSubmit = handleSubmit(async (payload) => {
    setFormError("");
    try {
      await registerAccount(payload);
      navigate("/dashboard", { replace: true });
    } catch (error) {
      setFormError(getErrorMessage(error, "Unable to create account"));
    }
  });

  return (
    <AuthShell
      description="Start with an owner account for your client project workspace."
      footer={
        <>
          Already have an account? <AuthFooterLink to="/login">Sign in</AuthFooterLink>
        </>
      }
      maxWidth="lg"
      title="Create your TaskPilot account"
    >
      <form className="grid gap-4" onSubmit={onSubmit}>
        <Input
          autoComplete="name"
          error={errors.name?.message}
          label="Your name"
          placeholder="Alex Morgan"
          type="text"
          {...register("name")}
        />
        <Input
          autoComplete="email"
          error={errors.email?.message}
          label="Email"
          placeholder="you@example.com"
          type="email"
          {...register("email")}
        />
        <Input
          autoComplete="new-password"
          error={errors.password?.message}
          label="Password"
          placeholder="At least 8 characters"
          type="password"
          {...register("password")}
        />
        <FormError message={formError} />
        <Button className="w-full" isLoading={isLoading} type="submit">
          Create account
        </Button>
      </form>
    </AuthShell>
  );
};
