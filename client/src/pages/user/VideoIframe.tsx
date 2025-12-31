import { cn } from "@/lib/utils";
import React, { useEffect, useState } from "react";

const VideoIframe: React.FC<{ src: string }> = ({ src }) => {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 3000);
    return () => clearTimeout(timer);
  }, []);

  const mutedSrc = src.includes("?") ? `${src}&mute=1` : `${src}?mute=1`;

  return (
    <div className="relative w-full aspect-video bg-black overflow-hidden rounded-md">
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center z-30 bg-black/40">
          <div className="w-8 h-8 border-4 border-yellow-700/30 rounded-full border-t-yellow-500 animate-spin" />
        </div>
      )}

      <iframe
        src={mutedSrc}
        width="100%"
        height="100%"
        allow="encrypted-media"
        className={cn(
          "w-full h-full pointer-events-none transition-all duration-300 border-none",
          loading ? "blur-md opacity-50" : "blur-0 opacity-100"
        )}
      />
    </div>
  );
};

export default VideoIframe;
