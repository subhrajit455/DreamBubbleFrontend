import React, { useState, useRef, useEffect } from 'react';
import { UploadCloud, RefreshCw, Trash2, AlertCircle, Image as ImageIcon } from 'lucide-react';
import api from '../../../api/apiClient';
import SafeImage from '../../common/SafeImage';

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

/**
 * Reusable Admin ImageUpload component backed by POST /api/admin/uploads (VaisBucket proxy).
 * Features themed dropzone (beige-100, dashed beige-300 border, gold-500 on drag-over),
 * client-side JPEG/PNG/WebP and 5 MB validation, preview, gold progress bar, and Replace/Remove.
 */
export default function ImageUpload({
  imageUrl = '',
  imageFileId = null,
  folder = 'menu-items',
  onChange,
  onUploadStateChange,
  onTempFileUploaded,
  onTempFileRemoved,
  error: externalError = '',
  optional = true,
}) {
  const fileInputRef = useRef(null);
  const unsavedIdsRef = useRef(new Set());
  const lastFailedFileRef = useRef(null);

  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');
  const [canRetry, setCanRetry] = useState(false);
  const [localPreviewUrl, setLocalPreviewUrl] = useState('');

  useEffect(() => {
    return () => {
      if (localPreviewUrl) {
        URL.revokeObjectURL(localPreviewUrl);
      }
    };
  }, [localPreviewUrl]);

  const validateFile = (file) => {
    if (!file) return 'No file selected.';
    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      return 'Only JPEG, PNG, and WebP images are supported.';
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      return 'Image exceeds the maximum allowed size of 5 MB.';
    }
    return '';
  };

  const cleanupUnsavedTempId = async (idToClean) => {
    if (!idToClean || !unsavedIdsRef.current.has(idToClean)) return;
    unsavedIdsRef.current.delete(idToClean);
    onTempFileRemoved?.(idToClean);
    try {
      await api.deleteUploadedImage(idToClean);
    } catch (_) {}
  };

  const handleFileUpload = async (file) => {
    const validationError = validateFile(file);
    if (validationError) {
      lastFailedFileRef.current = null;
      setCanRetry(false);
      setErrorMsg(validationError);
      return;
    }

    lastFailedFileRef.current = file;
    setCanRetry(false);
    setErrorMsg('');
    setProgress(0);
    setIsUploading(true);
    onUploadStateChange?.(true);

    if (localPreviewUrl) {
      URL.revokeObjectURL(localPreviewUrl);
    }
    const preview = URL.createObjectURL(file);
    setLocalPreviewUrl(preview);

    const previousId = imageFileId;

    try {
      const res = await api.uploadImage(file, {
        folder,
        onProgress: (pct) => setProgress(pct),
      });

      const uploadedUrl = res.fileUrl || res.data?.fileUrl;
      const uploadedId = res.fileId || res.data?.fileId;

      if (!uploadedUrl || !uploadedId) {
        throw new Error('Upload succeeded but image metadata was incomplete.');
      }

      // Delete earlier temp upload in the same unsaved form session if replaced again
      if (previousId && previousId !== uploadedId) {
        await cleanupUnsavedTempId(previousId);
      }

      lastFailedFileRef.current = null;
      setCanRetry(false);
      unsavedIdsRef.current.add(uploadedId);
      onTempFileUploaded?.(uploadedId);
      setProgress(100);
      onChange?.({ imageUrl: uploadedUrl, imageFileId: uploadedId });
    } catch (err) {
      setErrorMsg(err.message || 'Failed to upload image.');
      setCanRetry(true);
      URL.revokeObjectURL(preview);
      setLocalPreviewUrl('');
    } finally {
      setIsUploading(false);
      onUploadStateChange?.(false);
    }
  };

  const handleRetryUpload = () => {
    if (isUploading || !lastFailedFileRef.current) return;
    handleFileUpload(lastFailedFileRef.current);
  };

  const handleInputChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file) {
      handleFileUpload(file);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    if (!isUploading) setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (isUploading) return;
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFileUpload(file);
    }
  };

  const handleRemove = async () => {
    if (isUploading) return;
    lastFailedFileRef.current = null;
    setCanRetry(false);
    setErrorMsg('');
    if (localPreviewUrl) {
      URL.revokeObjectURL(localPreviewUrl);
      setLocalPreviewUrl('');
    }
    if (imageFileId) {
      await cleanupUnsavedTempId(imageFileId);
    }
    onChange?.({ imageUrl: '', imageFileId: null });
  };

  const triggerPicker = () => {
    if (!isUploading) {
      fileInputRef.current?.click();
    }
  };

  const activePreview = isUploading && localPreviewUrl ? localPreviewUrl : imageUrl;
  const displayError = errorMsg || externalError;

  return (
    <div className="space-y-2">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleInputChange}
        className="hidden"
      />

      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={!activePreview && !isUploading ? triggerPicker : undefined}
        className={`rounded-xl border-2 border-dashed p-3.5 transition-colors bg-[#F3EADB] ${
          isDragging
            ? 'border-[#C9A24A] bg-[#C9A24A]/10 ring-2 ring-[#C9A24A]/25'
            : 'border-[#E2D3B8] hover:border-[#C9A24A]/70'
        } ${!activePreview && !isUploading ? 'cursor-pointer' : ''}`}
      >
        {activePreview ? (
          <div className="flex flex-col sm:flex-row sm:items-center gap-3.5">
            <div className="w-20 h-20 rounded-lg overflow-hidden border border-[#E2D3B8] bg-[#FBF7EF] shrink-0">
              <SafeImage
                src={activePreview}
                alt="Uploaded preview"
                className="w-full h-full object-cover"
                placeholderClassName="w-full h-full bg-[#FBF7EF] text-[#9C7A2E]"
                iconClassName="w-7 h-7"
              />
            </div>

            <div className="flex-1 min-w-0 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#14295A]">
                <ImageIcon className="w-3.5 h-3.5 text-[#9C7A2E] shrink-0" />
                <span className="truncate">
                  {isUploading ? 'Uploading image…' : 'Image ready'}
                </span>
              </div>

              {isUploading ? (
                <div className="space-y-1">
                  <div className="w-full h-2 rounded-full bg-[#E2D3B8] overflow-hidden">
                    <div
                      className="h-full bg-[#C9A24A] transition-all duration-150 rounded-full"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <div className="text-[11px] font-semibold text-[#9C7A2E] flex items-center gap-1">
                    <RefreshCw className="w-3 h-3 animate-spin" />
                    <span>Uploading… {progress}%</span>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={triggerPicker}
                    className="px-3 py-1.5 rounded-lg bg-[#C9A24A] hover:bg-[#E8CF8F] text-[#14295A] font-bold text-xs transition-colors shadow-xs"
                  >
                    Replace
                  </button>
                  <button
                    type="button"
                    onClick={handleRemove}
                    className="px-3 py-1.5 rounded-lg bg-[#B5443A]/10 hover:bg-[#B5443A]/20 text-[#B5443A] font-semibold text-xs flex items-center gap-1 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remove</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="py-4 text-center space-y-1.5">
            <div className="w-10 h-10 mx-auto rounded-lg bg-[#FBF7EF] border border-[#E2D3B8] flex items-center justify-center text-[#9C7A2E]">
              <UploadCloud className="w-5 h-5" />
            </div>
            <div className="text-xs font-bold text-[#14295A]">
              Drag &amp; drop an image here, or{' '}
              <span className="text-[#9C7A2E] underline">browse</span>
            </div>
            <p className="text-[11px] text-[#3A5BA0]">JPEG, PNG, or WebP • Max 5 MB</p>
          </div>
        )}
      </div>

      {displayError && (
        <div
          role="alert"
          className="p-2.5 rounded-lg bg-[#B5443A]/10 border border-[#B5443A]/30 text-xs text-[#B5443A] flex flex-col sm:flex-row sm:items-center justify-between gap-2 font-medium"
        >
          <div className="flex items-start gap-1.5 min-w-0">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="min-w-0 space-y-0.5">
              <div className="break-words">{displayError}</div>
              {optional && !imageUrl && (
                <div className="text-[11px] text-[#3A5BA0] font-normal">
                  Image is optional — you can retry uploading or save without an image.
                </div>
              )}
            </div>
          </div>

          {canRetry && (
            <button
              type="button"
              onClick={handleRetryUpload}
              disabled={isUploading}
              className="self-start sm:self-center shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#C9A24A] hover:bg-[#E8CF8F] text-[#14295A] font-bold text-[11px] transition-colors shadow-xs disabled:opacity-50"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Retry</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
