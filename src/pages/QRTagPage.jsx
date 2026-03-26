import { useState } from "react";
import { QrCode, Download, Target, ShieldCheck } from "lucide-react";
import client from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function QRTagPage() {
  const { user } = useAuth();
  const [itemName, setItemName] = useState("");
  const [generatedTag, setGeneratedTag] = useState(null);
  const [loading, setLoading] = useState(false);

  const generateQRCode = async (event) => {
    event.preventDefault();
    if (!user) return;
    setLoading(true);

    try {
      const { data } = await client.post("/qr-tags", {
        userId: user.userId,
        itemName: itemName
      });
      
      const tagUrl = `${window.location.origin}/report-found?tag=${data.tagId}`;
      
      setGeneratedTag({
        id: data.tagId,
        url: tagUrl,
        name: data.itemName,
        qrImageUrl: `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(tagUrl)}`
      });
      setItemName("");
    } catch (err) {
      console.error("Failed to generate tag", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="animate-fade-in mx-auto max-w-4xl space-y-8">
      <div className="overflow-hidden rounded-[2.5rem] bg-white shadow-xl ring-1 ring-sand-200">
        <div className="bg-pine relative p-8 md:p-12 text-white overflow-hidden">
          <div className="absolute right-0 top-0 -mr-20 -mt-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
          <div className="relative z-10 flex flex-col md:flex-row gap-6 items-start md:items-center justify-between">
            <div>
              <h1 className="font-display text-4xl font-extrabold tracking-tight">Smart QR Tags</h1>
              <p className="mt-2 text-pine-100 text-lg max-w-md">
                Generate printable tags for your belongings. If someone finds it, they can scan the tag to notify you instantly.
              </p>
            </div>
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-md">
              <QrCode size={32} className="text-white" />
            </div>
          </div>
        </div>

        <div className="p-8 md:p-12">
          <div className="grid md:grid-cols-2 gap-12">
            <form onSubmit={generateQRCode} className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-ink mb-2">
                  What item are you tagging?
                </label>
                <input 
                  required
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  placeholder="e.g., My Black Dell Laptop"
                  className="w-full rounded-2xl border border-sand-200 bg-sand-50 px-5 py-4 text-ink outline-none transition-all focus:border-pine focus:bg-white focus:ring-4 focus:ring-pine/10"
                />
              </div>
              
              <button 
                type="submit" 
                disabled={loading || !itemName}
                className="group flex w-full items-center justify-center gap-2 rounded-2xl bg-coral py-4 text-lg font-bold text-white transition-all hover:shadow-lg hover:-translate-y-0.5 disabled:pointer-events-none disabled:opacity-70 disabled:bg-slate-400"
              >
                {loading ? (
                  <div className="h-6 w-6 animate-spin rounded-full border-2 border-white/30 border-t-white"></div>
                ) : (
                  <>
                    <Target size={20} className="transition-transform group-hover:scale-110" />
                    Generate Smart Tag
                  </>
                )}
              </button>

              <div className="rounded-2xl bg-sand-50 p-6 border border-sand-200">
                <h4 className="font-semibold text-ink flex items-center gap-2">
                  <ShieldCheck size={18} className="text-pine" /> How it works
                </h4>
                <ul className="mt-4 space-y-3 text-sm text-slate-600 list-disc list-inside">
                  <li>Generate a unique tag for an item.</li>
                  <li>Print the generated QR code.</li>
                  <li>Stick/Attach it to your item (laptops, wallets, keys).</li>
                  <li>Finders scan it to instantly report it found!</li>
                </ul>
              </div>
            </form>

            <div className="bg-sand-50 rounded-3xl p-8 flex flex-col items-center justify-center border-2 border-dashed border-sand-200 text-center min-h-[350px]">
              {generatedTag ? (
                <div className="animate-fade-in space-y-6 w-full max-w-xs">
                  <div className="bg-white p-4 rounded-2xl shadow-sm ring-1 ring-sand-200">
                    <img src={generatedTag.qrImageUrl} alt="QR Code" className="w-full h-auto aspect-square rounded-lg object-contain" />
                  </div>
                  <div>
                    <h4 className="font-display text-xl font-bold text-ink">{generatedTag.name}</h4>
                    <p className="text-sm text-slate-500 font-mono mt-1 bg-white px-3 py-1 rounded-full border border-sand-200 inline-block">{generatedTag.id}</p>
                  </div>
                  <button 
                    onClick={() => window.open(generatedTag.qrImageUrl, '_blank')}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-ink py-3 text-sm font-bold text-white transition-colors hover:bg-ink/80"
                  >
                    <Download size={18} /> Download Code
                  </button>
                </div>
              ) : (
                <div className="max-w-[14rem]">
                  <QrCode size={48} className="text-slate-300 mx-auto mb-4" />
                  <p className="text-slate-500 font-medium">Your generated QR tag will appear right here.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
