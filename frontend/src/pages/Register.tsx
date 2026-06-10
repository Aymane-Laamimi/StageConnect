import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth } from "../context/AuthContext";
import { ApiError } from "../lib/api";
import type { Role } from "../types";
import {
  AuthFooterLink,
  AuthFormPanel,
  AuthPageLayout,
} from "../components/AuthPageLayout";
import { Alert, Button, Input } from "../components/ui";
import { cn } from "../lib/cn";

const baseSchema = z.object({
  email: z.string().email("Email invalide"),
  password: z.string().min(6, "6 caractères minimum"),
  firstName: z.string().trim().optional(),
  lastName: z.string().trim().optional(),
  companyName: z.string().trim().optional(),
});

type Values = z.infer<typeof baseSchema>;

function makeSchema(role: Role) {
  return baseSchema.superRefine((data, ctx) => {
    if (role === "STUDENT") {
      if (!data.firstName) {
        ctx.addIssue({
          code: "custom",
          message: "Prénom requis",
          path: ["firstName"],
        });
      }
      if (!data.lastName) {
        ctx.addIssue({
          code: "custom",
          message: "Nom requis",
          path: ["lastName"],
        });
      }
    } else if (!data.companyName) {
      ctx.addIssue({
        code: "custom",
        message: "Nom d'entreprise requis",
        path: ["companyName"],
      });
    }
  });
}

const ROLE_TABS: { value: Role; label: string; hint: string }[] = [
  { value: "STUDENT", label: "Étudiant", hint: "Je cherche un stage" },
  { value: "COMPANY", label: "Entreprise", hint: "Je propose des stages" },
];

export default function Register() {
  const { register: registerUser, user } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState<Role>("STUDENT");
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(makeSchema(role)) });

  useEffect(() => {
    clearErrors();
  }, [role, clearErrors]);

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);
    try {
      await registerUser({
        email: values.email,
        password: values.password,
        role,
        ...(role === "STUDENT"
          ? { firstName: values.firstName, lastName: values.lastName }
          : { companyName: values.companyName }),
      });
      navigate("/dashboard");
    } catch (err) {
      if (err instanceof ApiError) {
        setServerError(
          err.status === 409
            ? "Un compte existe déjà avec cet email."
            : err.message
        );
      } else {
        setServerError("Inscription impossible. Veuillez réessayer.");
      }
    }
  });

  function selectRole(next: Role) {
    if (next === role) return;
    setRole(next);
    setServerError(null);
    reset({ firstName: "", lastName: "", companyName: "" });
  }

  return (
    <AuthPageLayout>
      <AuthFormPanel
        eyebrow="Inscription"
        title="Créer un compte"
        description="Rejoignez StageConnect en tant qu'étudiant ou entreprise."
        footer={
          <AuthFooterLink
            text="Déjà inscrit ?"
            linkText="Se connecter"
            to="/login"
          />
        }
      >
        <div className="auth-role-tabs mb-5 grid grid-cols-2 gap-2 rounded-lg p-1">
          {ROLE_TABS.map((tab) => {
            const active = role === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => selectRole(tab.value)}
                aria-pressed={active}
                className={cn(
                  "auth-role-tab",
                  active ? "auth-role-tab-active" : "auth-role-tab-inactive"
                )}
              >
                <span>{tab.label}</span>
                <span className="text-xs font-normal opacity-70">{tab.hint}</span>
              </button>
            );
          })}
        </div>

        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          {serverError && <Alert variant="error">{serverError}</Alert>}

          {role === "STUDENT" ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Prénom"
                autoComplete="given-name"
                placeholder="Amal"
                {...register("firstName")}
                error={errors.firstName?.message}
              />
              <Input
                label="Nom"
                autoComplete="family-name"
                placeholder="Benani"
                {...register("lastName")}
                error={errors.lastName?.message}
              />
            </div>
          ) : (
            <Input
              label="Nom de l'entreprise"
              autoComplete="organization"
              placeholder="Ma Société SARL"
              {...register("companyName")}
              error={errors.companyName?.message}
            />
          )}

          <Input
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="vous@exemple.com"
            {...register("email")}
            error={errors.email?.message}
          />

          <Input
            label="Mot de passe"
            type="password"
            autoComplete="new-password"
            placeholder="6 caractères minimum"
            {...register("password")}
            error={errors.password?.message}
          />

          <Button type="submit" className="mt-2 w-full" loading={isSubmitting}>
            Créer mon compte
          </Button>
        </form>
      </AuthFormPanel>
    </AuthPageLayout>
  );
}
