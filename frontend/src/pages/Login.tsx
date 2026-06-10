import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth } from "../context/AuthContext";
import { ApiError } from "../lib/api";
import {
  AuthFooterLink,
  AuthFormPanel,
  AuthPageLayout,
} from "../components/AuthPageLayout";
import { Alert, Button, Input } from "../components/ui";

const schema = z.object({
  email: z.string().email("Email invalide"),
  password: z.string().min(1, "Mot de passe requis"),
});

type Values = z.infer<typeof schema>;

export default function Login() {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema) });

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  const from =
    (location.state as { from?: string } | null)?.from ?? "/dashboard";

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);
    try {
      await login(values.email, values.password);
      navigate(from, { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        setServerError(
          err.status === 401
            ? "Email ou mot de passe incorrect."
            : err.message
        );
      } else {
        setServerError("Connexion impossible. Veuillez réessayer.");
      }
    }
  });

  return (
    <AuthPageLayout>
      <AuthFormPanel
        eyebrow="Connexion"
        title="Bon retour"
        description="Accédez à votre espace pour gérer stages et candidatures."
        footer={
          <AuthFooterLink
            text="Pas encore de compte ?"
            linkText="Créer un compte"
            to="/register"
          />
        }
      >
        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          {serverError && <Alert variant="error">{serverError}</Alert>}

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
            autoComplete="current-password"
            placeholder="••••••••"
            {...register("password")}
            error={errors.password?.message}
          />

          <Button type="submit" className="mt-2 w-full" loading={isSubmitting}>
            Se connecter
          </Button>
        </form>
      </AuthFormPanel>
    </AuthPageLayout>
  );
}
