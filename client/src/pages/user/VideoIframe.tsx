import { cn } from "@/lib/utils";
import React, { useState, useEffect } from "react";

const VideoIframe: React.FC<{ src: string }> = ({ src }) => {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 3000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      {loading && (
        <div className="absolute flex items-center justify-center z-30 text-white text-lg font-bold">
          <div className="w-8 h-8 border-5 border-yellow-700 rounded-full border-t-yellow-950 animate-spin"></div>
        </div>
      )}
      <div>
        <iframe
          src={src}
          width="100%"
          allow="autoplay"
          className={cn(
            "pointer-events-none transition-all duration-300",
            loading ? "blur-md opacity-50" : "blur-0 opacity-100"
          )}
        />
      </div>
    </>
  );
};

export default VideoIframe;
