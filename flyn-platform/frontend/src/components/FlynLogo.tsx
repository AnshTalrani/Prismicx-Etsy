import { cn } from "@/lib/utils";
import flynLogo from "@/assets/flyn-logo.png";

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
  const sizeClasses = {
    sm: "h-6",
    md: "h-8",
    lg: "h-10",
  };

  return (
    <div className={cn("flex items-center gap-2 min-w-0", className)}>
      <img
        src={flynLogo}
        alt="Flyn"
        className={cn(sizeClasses[size], "object-contain flex-shrink-0", variant === "white" && "brightness-0 invert")}
      />
      {showText && customText && customText !== "Flyn" && (
        <span className={cn(
          "font-semibold truncate max-w-[120px]",
          size === "sm" && "text-sm",
          size === "md" && "text-base",
          size === "lg" && "text-lg",
          variant === "white" ? "text-white" : "text-primary"
        )}>
          {customText}
        </span>
      )}
    </div>
  );
};

export default FlynLogo;
