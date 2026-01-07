import { cn } from "@/lib/utils";
import { useState } from "react";

interface FlynLogoProps {
  className?: string;
  showText?: boolean;
  size?: "sm" | "md" | "lg";
  customText?: string;
  variant?: "default" | "white";
}

const FlynLogo = ({ 
  className, 
  showText = true, 
  size = "md", 
  customText,
  variant = "default"
}: FlynLogoProps) => {
  const [imgOk, setImgOk] = useState(true);
  const sizeClasses = {
    sm: "h-6",
    md: "h-8",
    lg: "h-10",
  };

  return (
    <div className={cn("flex items-center gap-2 min-w-0", className)}>
      {imgOk ? (
        <img
          src="/flyn-favicon-v2.png"
          alt="Flyn"
          onError={() => setImgOk(false)}
          className={cn(sizeClasses[size], "object-contain flex-shrink-0", variant === "white" && "brightness-0 invert")}
        />
      ) : (
        <div
          className={cn(
            sizeClasses[size],
            "aspect-square rounded-md flex items-center justify-center font-bold",
            variant === "white" ? "bg-white/10 text-white" : "bg-primary/10 text-primary"
          )}
        >
          {(customText && customText[0]) || "F"}
        </div>
      )}
      {showText && (
        <span className={cn(
          "font-semibold truncate max-w-[120px]",
          size === "sm" && "text-sm",
          size === "md" && "text-base",
          size === "lg" && "text-lg",
          variant === "white" ? "text-white" : "text-primary"
        )}>
          {customText || "Flyn"}
        </span>
      )}
    </div>
  );
};

export default FlynLogo;
