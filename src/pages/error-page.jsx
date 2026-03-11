import { useRouteError, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Home } from "lucide-react";

const ErrorPage = () => {
  const error = useRouteError();
  console.error(error);

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] gap-6 text-center px-4">
      <div className="p-6 bg-red-500/10 rounded-full border border-red-500/20">
        <AlertTriangle size={64} className="text-red-500" />
      </div>
      
      <div className="space-y-2">
        <h1 className="text-4xl font-black text-white">Oops! Error</h1>
        <p className="text-gray-400 max-w-md">
          {error.statusText || error.message || "Something went wrong while loading this page."}
        </p>
      </div>

      <div className="flex gap-4">
        <Button asChild variant="destructive" className="flex items-center gap-2">
          <Link to="/">
            <Home size={18} />
            Back to Home
          </Link>
        </Button>
      </div>

      <p className="text-xs text-gray-600 uppercase tracking-widest mt-10">Error Code: {error.status || "Unknown"}</p>
    </div>
  );
};

export default ErrorPage;
