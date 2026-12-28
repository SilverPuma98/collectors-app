import imageCompression from 'browser-image-compression';

export type ImagePreset = 'pieza' | 'galeria' | 'avatar';

export const STORAGE_CACHE_CONTROL = '31536000';

const PRESETS: Record<
  ImagePreset,
  { maxSizeMB: number; maxWidthOrHeight: number; initialQuality: number }
> = {
  pieza: { maxSizeMB: 0.35, maxWidthOrHeight: 1400, initialQuality: 0.82 },
  galeria: { maxSizeMB: 0.3, maxWidthOrHeight: 1280, initialQuality: 0.8 },
  avatar: { maxSizeMB: 0.15, maxWidthOrHeight: 512, initialQuality: 0.8 },
};

export interface OptimizedImageResult {
  file: File;
  extension: string;
  contentType: string;
}

export async function optimizeImage(
  file: File,
  preset: ImagePreset = 'pieza'
): Promise<OptimizedImageResult> {
  const config = PRESETS[preset];

  try {
    const compressed = await imageCompression(file, {
      maxSizeMB: config.maxSizeMB,
      maxWidthOrHeight: config.maxWidthOrHeight,
      initialQuality: config.initialQuality,
      fileType: 'image/webp',
      useWebWorker: true,
    });

    const baseName = file.name.replace(/\.[^/.]+$/, '');
    const webpFile = new File([compressed], `${baseName}.webp`, {
      type: 'image/webp',
    });

    return {
      file: webpFile,
      extension: 'webp',
      contentType: 'image/webp',
    };
  } catch (error) {
    console.warn('No se pudo convertir a WebP, se usará el archivo original:', error);
    const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
    return {
      file,
      extension: ext,
      contentType: file.type || 'image/jpeg',
    };
  }
}