import React, { useRef } from "react";
import { Image as ImageIcon, X } from "lucide-react";

interface ImageUploadProps {
  onImageSelect: (base64: string) => void;
  selectedImage: string | null;
  onClear: () => void;
}

export default function ImageUpload({
  onImageSelect,
  selectedImage,
  onClear,
}: ImageUploadProps) {

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // =========================
  // HANDLE FILE CHANGE
  // =========================

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {

    const file = e.target.files?.[0];

    if (!file) return;

    // Validate image type
    if (!file.type.startsWith("image/")) {
      alert("Please upload a valid image file.");
      return;
    }

    // Limit size (5MB)
    const MAX_SIZE = 5 * 1024 * 1024;

    if (file.size > MAX_SIZE) {
      alert("Image must be smaller than 5MB.");
      return;
    }

    const reader = new FileReader();

    reader.onloadend = () => {
      onImageSelect(reader.result as string);
    };

    reader.readAsDataURL(file);

    // Reset input
    e.target.value = "";

  };

  // =========================
  // UI
  // =========================

  return (

    <div className="relative flex items-center">

      {/* IMAGE PREVIEW */}

      {selectedImage ? (

        <div className="relative w-16 h-16 rounded-lg overflow-hidden border border-zinc-200 dark:border-zinc-700">

          <img
            src={selectedImage}
            alt="Uploaded preview"
            className="w-full h-full object-cover"
          />

          <button
            onClick={onClear}
            aria-label="Remove image"
            className="absolute top-1 right-1 p-0.5 bg-black/50 text-white rounded-full hover:bg-black/70"
          >
            <X className="w-3 h-3" />
          </button>

        </div>

      ) : (

        <>
          {/* Upload Button */}

          <button
            onClick={() => fileInputRef.current?.click()}
            aria-label="Upload image"
            title="Upload image"
            className="p-2 text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
          >
            <ImageIcon className="w-5 h-5" />
          </button>

          {/* Hidden File Input */}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
        </>

      )}

    </div>

  );

}