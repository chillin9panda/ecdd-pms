import React from "react";

interface LoadingScreenProps {
  message?: string;
  fullScreen?: boolean;
}

const LoadingScreen: React.FC<LoadingScreenProps> = ({
  message = "Loading...",
  fullScreen = true,
}) => {
  const containerClasses = fullScreen
    ? "fixed inset-0 z-50 bg-white/70 backdrop-blur-sm"
    : "w-full h-full min-h-[400px]";

  return (
    <div className={`${containerClasses} flex items-center justify-center`}>
      <div className="flex flex-col items-center gap-6">
        <div className="w-20 h-20 border-[6px] border-green-800 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-green-900 font-serif text-xl tracking-wide animate-pulse">
          {message}
        </p>
      </div>
    </div>
  );
};

export default LoadingScreen;
