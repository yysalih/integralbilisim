import { useEffect, useRef, useState } from "react";

/**
 * Öğe görüş alanına `margin` kadar yaklaştığında true olur ve öyle kalır.
 *
 * Tarayıcının yerel `loading="lazy"` eşiği mobilde ~1250 px: ilk ekranın hemen
 * altındaki görseller yine açılışta iner ve ana görselle bant genişliğini paylaşır.
 * Video `poster` niteliği ise tembel yüklemeyi hiç desteklemez. Bu kanca ikisi için.
 */
export function useNearViewport<T extends HTMLElement>(margin = "300px") {
  const ref = useRef<T>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || near) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: `${margin} ${margin}` },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [near, margin]);

  return { ref, near };
}
