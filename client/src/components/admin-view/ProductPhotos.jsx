import { ImagePlus, X } from "lucide-react";
import { toast } from "sonner";
import apiClient from "@/lib/apiClient";

export default function ProductPhotos({ photos, onChange, busy, setUploading }) {
  async function upload(files) {
    if (busy || !files.length) return;
    if (files.length + photos.length > 8) return toast.error("Choose up to 8 photos per product");
    if (files.some(file => !["image/jpeg","image/png","image/webp"].includes(file.type))) {
      return toast.error("Use JPG, PNG or WebP images");
    }
    setUploading(true);
    const next = [...photos];
    for (const file of files) {
      const body = new FormData();
      body.append("my_file", file);
      try {
        const { data } = await apiClient.post("/api/product/upload-image", body);
        const url = data.result?.secure_url || data.result?.url;
        if (!data.success || !url) throw new Error();
        if (!next.includes(url)) next.push(url);
      } catch {
        toast.error("Failed to upload " + file.name + ". Try again.");
      }
    }
    onChange(next);
    setUploading(false);
  }

  return <fieldset disabled={busy} className="mt-5 space-y-3">
    <legend className="flex w-full justify-between text-sm font-semibold">Product photos <span>{photos.length}/8</span></legend>
    {photos.length > 0 && <>
      <div className="grid grid-cols-3 gap-2">
        {photos.map((src, i) => <div key={src} className="relative">
          <button type="button" aria-label={"Set photo " + (i+1) + " as cover"} aria-pressed={!i}
            onClick={() => onChange([src, ...photos.filter(url => url !== src)])}
            className="block aspect-square w-full overflow-hidden rounded-xl border bg-stone-50 aria-pressed:ring-2 aria-pressed:ring-[#52172a]">
            <img src={src} className="h-full w-full object-contain" alt="" />
            {!i && <span className="absolute bottom-1 left-1 rounded-full bg-[#52172a] px-2 py-1 text-[10px] text-white">Cover</span>}
          </button>
          <button type="button" aria-label={"Remove photo " + (i+1)} onClick={() => onChange(photos.filter(url => url !== src))}
            className="absolute right-1 top-1 rounded-full bg-white p-1.5 shadow"><X size={14}/></button>
        </div>)}
      </div>
      <p className="text-xs text-stone-500">Select a photo to make it the cover.</p>
    </>}
    {photos.length < 8 && <label onDragOver={e => e.preventDefault()} onDrop={e => {e.preventDefault(); upload([...e.dataTransfer.files]);}}
      className="flex cursor-pointer flex-col items-center gap-1 rounded-2xl border border-dashed border-[#b6939c] bg-[#fcf6f4] p-5 text-sm text-[#52172a] focus-within:ring-2">
      <input type="file" multiple accept="image/jpeg,image/png,image/webp" className="sr-only"
        onChange={e => {upload([...e.target.files]); e.target.value = "";}} />
      <ImagePlus/> {busy ? "Please wait…" : "Choose or drop photos"}
      <span className="text-xs text-stone-500">JPG, PNG or WebP</span>
    </label>}
  </fieldset>;
}
