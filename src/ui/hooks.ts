import { useEffect, useState } from 'preact/hooks';
import { getBuiltin } from '../assets/images';
import { getUserImage } from '../storage/images';

/** URL de miniatura de una imagen (incluida o propia). Libera la URL al desmontar. */
export function useThumbUrl(imageId: string): string | null | undefined {
  const [url, setUrl] = useState<string | null | undefined>(() => getBuiltin(imageId)?.url);
  useEffect(() => {
    const b = getBuiltin(imageId);
    if (b) {
      setUrl(b.url);
      return;
    }
    let revoke: string | null = null;
    let alive = true;
    void getUserImage(imageId).then((img) => {
      if (!alive) return;
      if (!img) return setUrl(null);
      revoke = URL.createObjectURL(img.thumb);
      setUrl(revoke);
    });
    return () => {
      alive = false;
      if (revoke) URL.revokeObjectURL(revoke);
    };
  }, [imageId]);
  return url;
}
