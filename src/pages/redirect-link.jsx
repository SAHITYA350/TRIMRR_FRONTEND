import { storeClicks } from "@/db/apiClicks";
import { getLongUrl } from "@/db/apiUrls";
import useFetch from "@/hooks/use-fetch";
import { useEffect, useRef } from "react";
import { useParams } from "react-router-dom";
import { BarLoader } from "react-spinners";

const RedirectLink = () => {
  const { id } = useParams();
  const hasTracked = useRef(false);

  const { loading, data, fn: fetchLongUrl } = useFetch(getLongUrl);

  useEffect(() => {
    if (id) fetchLongUrl(id);
  }, [id]);

  useEffect(() => {
    if (!loading && data?.original_url && !hasTracked.current) {
      hasTracked.current = true;

      storeClicks({
        id: data.id,
        originalUrl: data.original_url,
      });

      window.location.href = data.original_url;
    }
  }, [loading, data]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <BarLoader width="150px" color="#3b82f6" />
      </div>
    );
  }

  if (!loading && !data) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center gap-4 text-white">
        <h1 className="text-5xl font-black bg-gradient-to-r from-red-500 to-orange-500 bg-clip-text text-transparent">404</h1>
        <h2 className="text-2xl font-bold">Link Not Found</h2>
        <p className="text-gray-400 max-w-sm text-center">The short link you followed is either invalid or has been removed.</p>
        <button 
          onClick={() => window.location.href = '/'}
          className="mt-4 px-6 py-2 bg-blue-600 hover:bg-blue-500 rounded-full transition-all"
        >
          Go Back Home
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950"></div>
  );
};

export default RedirectLink;
