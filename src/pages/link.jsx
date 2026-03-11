import CopyButton from "@/components/copy-button";
import DeviceStats from "@/components/device-stats";
import Location from "@/components/location-stats";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UrlState } from "@/context";
import { getClicksForUrl } from "@/db/apiClicks";
import { deleteUrl, getUrl } from "@/db/apiUrls";
import useFetch from "@/hooks/use-fetch";
import { LinkIcon, Download, Trash } from "lucide-react";
import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { BarLoader, BeatLoader } from "react-spinners";
import ClicksChart from "@/components/clicks-chart";

const Link = () => {
  const { id } = useParams();
  const { user } = UrlState();
  const navigate = useNavigate();

  // URL data
  const {
    loading: loadingUrl,
    data: url,
    fn: fetchUrl,
    error,
  } = useFetch(() => getUrl({ id }));

  // Stats data
  const {
    loading: loadingStats,
    data: stats,
    fn: fetchStats,
  } = useFetch(() => getClicksForUrl(id));

  // Delete
  const {
    loading: loadingDelete,
    fn: deleteLink,
  } = useFetch(() => deleteUrl({ id }));


  // Fetch data once user is ready
  useEffect(() => {
    if (!user?.id) return;

    fetchUrl();
    fetchStats();
  }, [user?.id]);


  // Redirect on error
  useEffect(() => {
    if (error) navigate("/dashboard");
  }, [error, navigate]);

  const handleDelete = async () => {
    await deleteLink();
    navigate("/dashboard");
  };

  const downloadImage = async () => {
    if (!url?.qr_code) return;

    const res = await fetch(url.qr_code);
    const blob = await res.blob();
    const blobUrl = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = blobUrl;
    a.download = `${url.title || "qr-code"}.png`;
    a.click();

    URL.revokeObjectURL(blobUrl);
  };

  const shortLink = url?.custom_url || url?.short_url || "";

  const isLoading = loadingUrl || loadingStats;

  return (
    <>
      {/* Navigation Buttons */}
      <div className="flex justify-between items-center mb-10">
        <Button 
          variant="outline" 
          onClick={() => navigate("/dashboard")}
          className="flex items-center gap-2 text-white border-white/20 hover:bg-white/10 hover:border-white/40 transition-all duration-300 group px-6 py-5 rounded-xl shadow-lg hover:shadow-white/5"
        >
          <LinkIcon size={16} className="rotate-45 group-hover:-translate-x-1 transition-transform" />
          Back to Dashboard
        </Button>
      </div>

      {(loadingUrl || loadingStats) && (
        <BarLoader className="mb-6" width="100%" color="#fff" />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">

        {/* LEFT SIDE: URL INFO */}
        <div className="flex flex-col gap-8 lg:col-span-5">

          {loadingUrl ? (
            <div className="flex justify-center py-20"><BeatLoader color="#fff" /></div>
          ) : (
            <div className="flex flex-col gap-6 p-8 bg-white/5 backdrop-blur-md rounded-3xl border border-white/10 shadow-2xl">
              <div className="space-y-2">
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tighter text-white flex items-center gap-4">
                  {url?.title}
                </h1>
                
                <a
                   href={`${import.meta.env.VITE_BACKEND_URL}/${shortLink.replace(/^\//, '')}`}
                  target="_blank"
                  className="text-2xl sm:text-3xl text-blue-400 font-bold hover:text-blue-300 transition-colors break-all" 
                >
                  {import.meta.env.VITE_BACKEND_URL?.replace(/^https?:\/\//, "")}/{shortLink.replace(/^\//, '')}
                </a> 
              </div>

              <div className="space-y-4">
                <a
                  href={url?.original_url}
                  target="_blank"
                  className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors text-sm sm:text-base break-all"
                >
                  <LinkIcon size={14} className="shrink-0" />
                  {url?.original_url}
                </a>

                <p className="text-xs font-medium text-gray-500 uppercase tracking-widest">
                  Created {url?.createdAt ? new Date(url.createdAt).toLocaleDateString() : "Date not available"}
                </p>
              </div>

              <div className="flex gap-3 pt-2">
                <CopyButton url={url} />

                <Button
                  size="icon"
                  variant="outline"
                  onClick={downloadImage}
                  disabled={loadingUrl}
                  className="h-12 w-12 rounded-xl border-white/10 hover:bg-white/10 text-white"
                >
                  <Download size={20} />
                </Button>

                <Button
                  size="icon"
                  variant="outline"
                  onClick={handleDelete}
                  disabled={loadingDelete}
                   className="h-12 w-12 rounded-xl border-white/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 border-red-500/20"
                >
                  {loadingDelete ? <BeatLoader size={8} color="currentColor" /> : <Trash size={20} />}
                </Button>
              </div>

              <div className="mt-4 p-4 bg-white rounded-2xl overflow-hidden shadow-2xl ring-8 ring-white/5">
                <img
                  src={url?.qr_code}
                  className="w-full h-auto object-contain"
                  alt="qr code"
                />
              </div>
            </div>
          )}

        </div>

        {/* RIGHT SIDE: ANALYTICS */}
        <div className="lg:col-span-7">
          <Card className="bg-white/5 backdrop-blur-md border-white/10 shadow-2xl rounded-3xl overflow-hidden h-full">
            <CardHeader className="bg-white/5 border-b border-white/5 py-8 px-10">
              <CardTitle className="text-3xl sm:text-4xl font-black text-white">
                Click Statistics
              </CardTitle>
            </CardHeader>

            {loadingStats ? (
              <CardContent className="flex justify-center py-24">
                <BeatLoader color="#fff" />
              </CardContent>
            ) : stats && stats.length ? (
              <CardContent className="flex flex-col gap-10 p-10">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <Card className="bg-white/5 border-white/10 shadow-xl p-6 rounded-2xl group hover:border-blue-500/50 transition-all duration-300">
                    <p className="text-gray-400 text-sm font-bold uppercase tracking-widest mb-1">Total Clicks</p>
                    <p className="text-6xl font-black bg-gradient-to-br from-white to-gray-500 bg-clip-text text-transparent group-hover:scale-110 transition-transform origin-left">
                      {stats.length}
                    </p>
                  </Card>
                </div>

                <div className="space-y-6">
                  <div>
                    <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                       <div className="w-1.5 h-6 bg-green-500 rounded-full"></div>
                       Clicks over Time
                    </h3>
                    <ClicksChart stats={stats} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                       <div className="w-1.5 h-6 bg-blue-500 rounded-full"></div>
                       Location Data
                    </h3>
                    <Location stats={stats} />
                  </div>

                  <div>
                    <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                       <div className="w-1.5 h-6 bg-purple-500 rounded-full"></div>
                       Device Info
                    </h3>
                    <DeviceStats stats={stats} />
                  </div>
                </div>
              </CardContent>
            ) : (
              <CardContent className="flex flex-col items-center justify-center py-32 text-gray-500 gap-4">
                <div className="h-20 w-20 rounded-full bg-white/5 flex items-center justify-center">
                  <LinkIcon size={32} className="opacity-20" />
                </div>
                <p className="text-xl font-medium tracking-tight">No statistics yet</p>
              </CardContent>
            )}
          </Card>
        </div>
      </div>
    </>
  );
};

export default Link;
