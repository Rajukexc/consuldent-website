import { Link } from "react-router-dom";
import { Button } from "@/components/ui/Button";

export function NotFoundPage() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <p className="text-6xl font-display font-bold text-brand-200">404</p>
      <h1 className="mt-4 font-display text-2xl font-bold text-slate-900">
        Page not found
      </h1>
      <p className="mt-2 text-slate-600">
        The page you're looking for doesn't exist.
      </p>
      <Link to="/" className="mt-8">
        <Button>Back to home</Button>
      </Link>
    </div>
  );
}
