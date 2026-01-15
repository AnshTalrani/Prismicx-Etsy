import { cn } from "@/lib/utils";
import { forwardRef } from "react";
import flynIcon from "@/assets/flyn_icon.png";

interface FlynLogoProps {
  className?: string;
  showText?: boolean;
  size?: "sm" | "md" | "lg";
  customText?: string;
}

const FlynLogo = forwardRef<HTMLDivElement, FlynLogoProps>(
  ({ className, showText = true, size = "md", customText }, ref) => {
    const sizeClasses = {
      sm: "h-6 w-6",
      md: "h-8 w-8",
      lg: "h-10 w-10",
    };

    const textSizes = {
      sm: "text-base",
      md: "text-lg",
      lg: "text-xl",
    };

    // Truncate text if too long
    const displayText = customText || "Flyn";
    const truncatedText = displayText.length > 12 ? displayText.slice(0, 12) : displayText;

    return (
      <div ref={ref} className={cn("flex items-center gap-2 min-w-0", className)}>
        <img 
          src={flynIcon}
          alt="Flyn Icon"
          className={cn(sizeClasses[size], "flex-shrink-0")}
        />
        
        {showText && (
          <span className={cn(
            "font-bold flyn-gradient-text truncate max-w-[140px]",
            textSizes[size]
          )}>
            {truncatedText}
          </span>
        )}
      </div>
    );
  }
);

FlynLogo.displayName = "FlynLogo";

export default FlynLogo;
