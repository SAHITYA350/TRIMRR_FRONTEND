import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import * as Yup from "yup";
import { BeatLoader } from "react-spinners";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Error from "@/components/error";

import useFetch from "@/hooks/use-fetch";
import { signup } from "@/db/apiAuth";
import { CircleX, LucideDelete, Eye, EyeOff } from "lucide-react";
import { UrlState } from "@/context";

const Signup = () => {
  const { fetchUser } = UrlState();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const longLink = searchParams.get("createNew");

  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    profile_pic: null,
  });

  const [errors, setErrors] = useState({});
  const [previewUrl, setPreviewUrl] = useState(null);
  const [showPassword, setShowPassword] = useState(false);

  const { data, error, loading, fn: fnSignup } = useFetch(signup);

  /* -------------------- Effects -------------------- */
  useEffect(() => {
    if (!error && data) {
      fetchUser();
      navigate(`/dashboard?${longLink ? `createNew=${longLink}` : ""}`);
    }
  }, [data, error, navigate, longLink]);

  // Cleanup: revoke object URLs to prevent memory leaks
  useEffect(() => {
    if (!formData.profile_pic) {
      setPreviewUrl(null);
      return;
    }

    if (formData.profile_pic instanceof File) {
      const url = URL.createObjectURL(formData.profile_pic);
      setPreviewUrl(url);

      return () => {
        URL.revokeObjectURL(url);
      };
    } else if (typeof formData.profile_pic === "string") {
      setPreviewUrl(formData.profile_pic);
    }
  }, [formData.profile_pic]);

  /* -------------------- Handlers -------------------- */
  const handleInputChange = (e) => {
    const { name, value, files } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: files ? files[0] : value,
    }));
  };

  const removeProfilePic = () => {
    if (formData.profile_pic) {
      URL.revokeObjectURL(formData.profile_pic);
    }

    setFormData((prev) => ({ ...prev, profile_pic: null }));

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    setErrors((prev) => ({ ...prev, profile_pic: null }));
  };

  const handleSignup = async () => {
    setErrors({});

    try {
      const schema = Yup.object({
        name: Yup.string().required("Name is required"),
        email: Yup.string()
          .email("Invalid email")
          .required("Email is required"),
        password: Yup.string()
          .min(6, "Password must be at least 6 characters")
          .required("Password is required"),
        profile_pic: Yup.mixed().required("Profile picture is required"),
      });

      await schema.validate(formData, { abortEarly: false });

      // Convert image to base64 if it's a file
      let profile_pic_url = formData.profile_pic;
      if (formData.profile_pic instanceof File) {
        profile_pic_url = await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result);
          reader.readAsDataURL(formData.profile_pic);
        });
      }

      await fnSignup({ ...formData, profile_pic: profile_pic_url });
    } catch (err) {
      if (err?.inner) {
        const formErrors = {};
        err.inner.forEach((e) => {
          formErrors[e.path] = e.message;
        });
        setErrors(formErrors);
      }
    }
  };

  /* -------------------- UI -------------------- */
  return (
    <Card className="w-full bg-gradient-to-b from-slate-900 to-slate-800 text-white border-slate-700 shadow-2xl">
      <CardHeader>
        <CardTitle className="text-2xl">Signup</CardTitle>
        <CardDescription className="text-slate-400">
          Create a new account if you haven’t already
        </CardDescription>
        {error && <Error message={error} />}
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Name */}
        <div>
          <Input
            name="name"
            placeholder="Enter name"
            onChange={handleInputChange}
          />
          {errors.name && <Error message={errors.name} />}
        </div>

        {/* Email */}
        <div>
          <Input
            name="email"
            type="email"
            placeholder="Enter email"
            onChange={handleInputChange}
          />
          {errors.email && <Error message={errors.email} />}
        </div>

        {/* Password */}
        <div className="space-y-1">
          <div className="relative">
            <Input
              name="password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter password"
              onChange={handleInputChange}
              className="pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors cursor-pointer z-10 p-1"
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
          {errors.password && <Error message={errors.password} />}
        </div>

        {/* Profile Picture */}
        <div className="space-y-2">
          <span className="text-sm text-slate-400">Profile Picture</span>

          <div className="flex items-center gap-4">
            {/* Preview */}
            <div className="relative">
              <div className="h-16 w-16 rounded-full overflow-hidden bg-slate-700 border border-slate-600">
                {previewUrl ? (
                  <img
                    src={previewUrl}
                    alt="Preview"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="flex h-full items-center justify-center text-xs text-slate-400">
                    No Image
                  </span>
                )}
              </div>
              {previewUrl && (
                <button
                  type="button"
                  onClick={removeProfilePic}
                  className="absolute -top-1.5 -right-1.5 bg-red-500 text-white rounded-full p-1 shadow-lg hover:bg-red-600 transition-colors cursor-pointer z-20 border border-white/20"
                >
                  <CircleX size={14} />
                </button>
              )}
            </div>

            {/* Upload */}
            <label
              htmlFor="profile_pic"
              className="cursor-pointer rounded-md border border-slate-600 px-4 py-2 text-sm
                         hover:bg-slate-700 transition"
            >
              Choose Image
            </label>

            <input
              ref={fileInputRef}
              id="profile_pic"
              name="profile_pic"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleInputChange}
            />
          </div>

          {errors.profile_pic && <Error message={errors.profile_pic} />}
        </div>
      </CardContent>

      <CardFooter>
        <Button onClick={handleSignup} disabled={loading} className="w-full cursor-pointer h-11 text-lg font-semibold bg-blue-600 hover:bg-blue-500 transition-all shadow-lg hover:shadow-blue-500/20">
          {loading ? <BeatLoader size={10} color="white" /> : "Create Account"}
        </Button>
      </CardFooter>
    </Card>
  );
};

export default Signup;
