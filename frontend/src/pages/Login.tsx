import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth } from "../context/AuthContext";
import { ApiError } from "../lib/api";
import { Alert, Button, Card, CardBody, Input } from "../components/ui";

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

  // Déjà connecté : rediriger vers le tableau de bord.
  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  // Page d'origine mémorisée par ProtectedRoute (state.from), sinon dashboard.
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
    <div className="mx-auto flex max-w-md flex-col gap-6 py-8">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-slate-900">Connexion</h1>
        <p className="mt-1 text-sm text-slate-600">
          Accédez à votre espace pour gérer stages et candidatures.
        </p>
      </div>

      <Card>
        <CardBody>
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

            <Button type="submit" className="w-full" loading={isSubmitting}>
              Se connecter
            </Button>
          </form>

          <p className="mt-5 text-center text-sm text-slate-600">
            Pas encore de compte ?{" "}
            <Link
              to="/register"
              className="font-medium text-indigo-600 hover:text-indigo-700"
            >
              Créer un compte
            </Link>
          </p>
        </CardBody>
      </Card>
    </div>
  );
}
