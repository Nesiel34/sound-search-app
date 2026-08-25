import { useEffect, useRef, useState } from "react";

interface FlyingThumbnailProps {
  imageUrl: string;
  originRect: DOMRect;
  targetRect: DOMRect;
  onArrived: () => void;
}

/**
 * Renders a fixed-position clone of the clicked result's thumbnail
 * and animates it (via CSS transition on transform) from where the
 * user clicked to the Image Container, fading out just as it lands
 * while the real image in the container fades in — see ImageContainer.
 */
export function FlyingThumbnail({ imageUrl, originRect, targetRect, onArrived }: FlyingThumbnailProps) {
  const [flown, setFlown] = useState(false);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    rafRef.current = requestAnimationFrame(() => setFlown(true));
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const size = 56; // origin thumbnail approx size
  const startStyle = {
    top: originRect.top,
    left: originRect.left,
    width: size,
    height: size,
    opacity: 1,
  };
  const endStyle = {
    top: targetRect.top,
    left: targetRect.left,
    width: targetRect.width,
    height: targetRect.height,
    opacity: 0,
  };

  const style = flown ? endStyle : startStyle;

  return (
    <img
      src={imageUrl}
      alt=""
      aria-hidden="true"
      className="flying-thumbnail"
      style={style}
      onTransitionEnd={onArrived}
    />
  );
}
