import { useRef, useState } from 'react';
import { UploadCloud, X, Loader2, ImagePlus } from 'lucide-react';
import { resolveMediaUrl, uploadApi } from '../../services/api';
import { useToast } from '../../context/ToastContext';

export function ImageUploader({
  multiple = false,
  images = [],
  onChange,
  label = 'Upload photos',
  maxFiles = 8,
}) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const toast = useToast();

  const handleFiles = async (fileList) => {
    const files = Array.from(fileList || []);
    if (!files.length) return;

    if (multiple && images.length + files.length > maxFiles) {
      toast.error(`You can upload up to ${maxFiles} photos.`);
      return;
    }

    setUploading(true);
    try {
      if (multiple) {
        const { data } = await uploadApi.uploadMultiple(files);
        onChange([...images, ...data.images]);
      } else {
        const { data } = await uploadApi.uploadSingle(files[0]);
        onChange(data.image.url);
      }
      toast.success('Photo uploaded successfully.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to upload image.');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  if (!multiple) {
    const currentUrl = typeof images === 'string' ? images : '';
    return (
      <div className="flex items-center gap-4">
        <div className="relative h-20 w-20 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800">
          {currentUrl ? (
            <img
              src={resolveMediaUrl(currentUrl)}
              alt="Avatar preview"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-slate-400">
              <ImagePlus className="h-6 w-6" />
            </div>
          )}
        </div>
        <div>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <UploadCloud className="h-4 w-4" />}
            {uploading ? 'Uploading...' : label}
          </button>
          <p className="mt-1 text-xs text-slate-500">JPEG, PNG or WebP up to 5 MB</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <input
        ref={inputRef}
        type="file"
        multiple
        accept="image/jpeg,image/png,image/webp,image/avif"
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
      <button
        type="button"
        disabled={uploading}
        onClick={() => inputRef.current?.click()}
        className="flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-4 py-6 text-center transition hover:border-brand-400 hover:bg-brand-50/30 dark:border-slate-700 dark:bg-slate-800/40 dark:hover:border-brand-500"
      >
        {uploading ? (
          <Loader2 className="h-7 w-7 animate-spin text-brand-500" />
        ) : (
          <UploadCloud className="h-7 w-7 text-brand-500" />
        )}
        <span className="mt-2 text-sm font-semibold text-slate-800 dark:text-slate-200">
          {uploading ? 'Uploading photos...' : label}
        </span>
        <span className="mt-0.5 text-xs text-slate-500">
          Up to {maxFiles} photos (JPEG, PNG, WebP • max 5 MB each)
        </span>
      </button>

      {images.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {images.map((img, idx) => (
            <div
              key={`${img.url}_${idx}`}
              className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800"
            >
              <img
                src={resolveMediaUrl(img.url)}
                alt={`Property ${idx + 1}`}
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => onChange(images.filter((_, i) => i !== idx))}
                className="absolute right-1.5 top-1.5 rounded-full bg-slate-900/75 p-1 text-white opacity-90 hover:bg-rose-600"
                title="Remove image"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
