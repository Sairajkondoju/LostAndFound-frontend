import { useState } from "react";
import { useNavigate } from "react-router-dom";
import client from "../api/client";
import { UploadCloud, FileText, MapPin, Calendar, CheckCircle2, AlertCircle, X, Image as ImageIcon } from "lucide-react";
const InputWrapper = ({ icon: Icon, children }) => (
  <div className="relative flex items-center">
    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400">
      <Icon size={20} />
    </div>
    {children}
  </div>
);

export default function ItemFormPage({ type }) {
  const navigate = useNavigate();
  const isLost = type === "lost";
  
  const [form, setForm] = useState({
    title: "",
    description: "",
    location: "",
    date: "",
    imageUrl: ""
  });
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const removeImage = () => {
    setImage(null);
    setImagePreview(null);
  };

  const handleUpload = async () => {
    if (!image) return form.imageUrl;
    const payload = new FormData();
    payload.append("file", image);
    const { data } = await client.post("/uploads", payload);
    return data.url;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);
    try {
      const imageUrl = await handleUpload();
      await client.post(isLost ? "/lost-items" : "/found-items", { ...form, imageUrl });
      navigate(isLost ? "/lost-items" : "/found-items");
    } catch (err) {
      setError(err.response?.data?.message || "Could not save item");
      setIsSubmitting(false);
    }
  };

  return (
    <section className="animate-fade-in mx-auto max-w-3xl">
      <div className="overflow-hidden rounded-[2.5rem] bg-white shadow-xl ring-1 ring-sand-200">
        <div className={`p-8 md:p-12 text-white ${isLost ? 'bg-coral' : 'bg-pine'} relative overflow-hidden`}>
          <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
          <div className="relative z-10">
            <h1 className="font-display text-4xl font-extrabold tracking-tight">
              Report {isLost ? "Lost" : "Found"} Item
            </h1>
            <p className="mt-2 text-white/80 text-lg max-w-xl">
              {isLost 
                ? "Provide details about what you lost so the community can help you find it."
                : "Enter the details of the item you found to help return it to its owner."}
            </p>
          </div>
        </div>

        <form className="p-8 md:p-12 space-y-8" onSubmit={handleSubmit}>
          {error && (
            <div className="flex items-center gap-3 rounded-2xl bg-red-50 p-4 text-red-600 ring-1 ring-red-100">
              <AlertCircle size={20} className="shrink-0" />
              <p className="text-sm font-medium">{error}</p>
            </div>
          )}

          <div className="space-y-6">
            <InputWrapper icon={FileText}>
              <input
                required
                className="w-full rounded-2xl border border-sand-200 bg-sand-50 py-4 pl-12 pr-4 text-ink outline-none transition-all placeholder:text-slate-400 focus:border-brand-primary focus:bg-white focus:ring-4 focus:ring-brand-primary/10"
                placeholder={`What did you ${isLost ? 'lose' : 'find'}? (e.g., Blue Backpack)`}
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </InputWrapper>

            <InputWrapper icon={MapPin}>
              <input
                required
                className="w-full rounded-2xl border border-sand-200 bg-sand-50 py-4 pl-12 pr-4 text-ink outline-none transition-all placeholder:text-slate-400 focus:border-brand-primary focus:bg-white focus:ring-4 focus:ring-brand-primary/10"
                placeholder={isLost ? "Where did you last see it?" : "Where did you find it?"}
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
              />
            </InputWrapper>

            <InputWrapper icon={Calendar}>
              <input
                required
                type="date"
                className="w-full rounded-2xl border border-sand-200 bg-sand-50 py-4 pl-12 pr-4 text-ink outline-none transition-all placeholder:text-slate-400 focus:border-brand-primary focus:bg-white focus:ring-4 focus:ring-brand-primary/10"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
            </InputWrapper>

            <div className="relative">
              <textarea
                required
                className="w-full rounded-2xl border border-sand-200 bg-sand-50 p-4 pl-4 text-ink outline-none transition-all placeholder:text-slate-400 focus:border-brand-primary focus:bg-white focus:ring-4 focus:ring-brand-primary/10 min-h-[120px] resize-y"
                placeholder="Provide a detailed description of the item (color, brand, distinguishing marks)..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
            
            {/* Image Upload Area */}
            <div>
              <p className="mb-3 font-semibold text-ink">Upload Photo (Optional)</p>
              {!imagePreview ? (
                <div className="relative flex min-h-[160px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-sand-200 bg-sand-50 px-6 py-8 text-center transition-all hover:bg-sand-100 hover:border-brand-primary/50">
                  <input
                    type="file"
                    accept="image/*"
                    className="absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0"
                    onChange={handleImageChange}
                  />
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-sand-200">
                    <UploadCloud size={28} className="text-brand-primary" />
                  </div>
                  <h4 className="mt-4 font-semibold text-ink">Click to upload or drag & drop</h4>
                  <p className="mt-1 text-sm text-slate-500">SVG, PNG, JPG or GIF (max. 5MB)</p>
                </div>
              ) : (
                <div className="relative rounded-2xl overflow-hidden ring-1 ring-sand-200 group">
                  <img src={imagePreview} alt="Preview" className="w-full h-64 object-cover" />
                  <div className="absolute inset-0 bg-ink/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      type="button" 
                      onClick={removeImage} 
                      className="flex items-center gap-2 rounded-full bg-white/20 backdrop-blur-md px-5 py-2.5 text-white font-semibold hover:bg-white/30 transition-colors"
                    >
                      <X size={18} /> Remove Image
                    </button>
                  </div>
                  <div className="absolute bottom-4 left-4 flex items-center gap-2 rounded-lg bg-ink/60 backdrop-blur-md px-3 py-1.5 text-xs font-medium text-white">
                    <ImageIcon size={14} /> {image.name}
                  </div>
                </div>
              )}
            </div>
          </div>

          <button 
            disabled={isSubmitting}
            className={`group flex w-full items-center justify-center gap-2 rounded-2xl py-4 text-lg font-bold text-white transition-all hover:shadow-lg hover:-translate-y-0.5 disabled:opacity-70 disabled:pointer-events-none ${isLost ? 'bg-coral hover:bg-coral/90' : 'bg-pine hover:bg-pine/90'}`}
          >
            {isSubmitting ? (
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-white/30 border-t-white"></div>
            ) : (
              <>
                <CheckCircle2 size={24} className="transition-transform group-hover:scale-110" />
                Submit Report
              </>
            )}
          </button>
        </form>
      </div>
    </section>
  );
}
