import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Card } from "./ui/card";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useRef, useState } from "react";
import Error from "./error";
import * as yup from "yup";
import useFetch from "@/hooks/use-fetch";
import { createUrl } from "@/db/apiUrls";
import { BeatLoader } from "react-spinners";
import { UrlState } from "@/context";
import { QRCode } from "react-qrcode-logo";

export function CreateLink({ setUrls }) {
  const { user } = UrlState();
  const navigate = useNavigate();
  const ref = useRef(null);

  const [searchParams, setSearchParams] = useSearchParams();
  const longLink = searchParams.get("createNew");

  const [errors, setErrors] = useState({});
  const [formValues, setFormValues] = useState({
    title: "", 
    longUrl: longLink || "",
    customUrl: "",
  });

  const schema = yup.object({
    title: yup.string().required("Title is required"),
    longUrl: yup.string().url("Must be a valid URL").required(),
    customUrl: yup.string(),
  });


  const { loading, error, fn } = useFetch(createUrl);

  const handleChange = (e) => {
    setFormValues((prev) => ({
      ...prev,
      [e.target.id]: e.target.value,
    }));
  };

  const createNewLink = async () => {
    setErrors({});
    try {
      await schema.validate(formValues, { abortEarly: false });

      const canvas = ref.current?.canvasRef?.current;
      const qrDataUrl = canvas.toDataURL("image/png");

      const data = await fn(
        {
          ...formValues,
        },
        qrDataUrl
      );

      // ✅ instant UI update
      setUrls?.((prev) => [data[0], ...prev]);

      navigate(`/link/${data[0].id}`);
    } catch (err) {
      if (err.inner) {
        const newErrors = {};
        err.inner.forEach((e) => (newErrors[e.path] = e.message));
        setErrors(newErrors);
      }
    }
  };

  return (
    <Dialog
      defaultOpen={!!longLink}
      onOpenChange={(open) => !open && setSearchParams({})}
    >
      <DialogTrigger asChild>
        <Button variant="destructive">Create New Link</Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md bg-gray-900 text-white">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">
            Create New
          </DialogTitle>
          <DialogDescription>
            Create a custom short URL with a QR code.
          </DialogDescription>
        </DialogHeader>

        {formValues.longUrl && (
          <div className="flex justify-center">
             <QRCode ref={ref} size={150} value={formValues.longUrl} />
          </div>
        )}

        <Input id="title" placeholder="Title" value={formValues.title} onChange={handleChange} className="bg-gray-800" />
        {errors.title && <Error message={errors.title} />}

        <Input id="longUrl" placeholder="Long URL" value={formValues.longUrl} onChange={handleChange} className="bg-gray-800" />
        {errors.longUrl && <Error message={errors.longUrl} />}

        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Card className="p-2 bg-gray-800 border-white/10 text-xs sm:text-sm text-gray-400 font-mono">
              {import.meta.env.VITE_BACKEND_URL?.replace(/^https?:\/\//, "")}
            </Card> 
            <span className="text-gray-600">/</span>
            <Input id="customUrl" placeholder="Custom URL (Optional)" value={formValues.customUrl} onChange={handleChange} className="bg-gray-800 border-white/10" />
          </div>
        </div>

        {error && <Error message={error.message} />}

        <DialogFooter>
          <Button
            variant="destructive"
            onClick={createNewLink}
            disabled={loading}
          >
            {loading ? <BeatLoader size={10} color="white" /> : "Create"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}