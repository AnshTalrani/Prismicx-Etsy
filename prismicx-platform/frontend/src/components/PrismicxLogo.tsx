import { cn } from "@/lib/utils";
import prismicxIcon from "@/assets/flyn_icon.png";

interface PrismicxLogoProps {
  className?: string;
  showText?: boolean;
  size?: "sm" | "md" | "lg";
  customText?: string;
  variant?: "default" | "white";
}

const PrismicxLogo = ({ 
  className, 
  showText = true, 
  size = "md", 
  customText,
  variant = "default"
}: PrismicxLogoProps) => {
  const sizeClasses = {
    sm: "h-6 w-6",
    md: "h-8 w-8",
    lg: "h-10 w-10",
  };

  return (
    <div className={cn("flex items-center gap-2 min-w-0", className)}>
      <img
        src={prismicxIcon}
        alt="Prismicx Icon"
        className={cn(sizeClasses[size], "object-contain flex-shrink-0", variant === "white" && "brightness-0 invert")}
      />
      {showText && (
        <span className={cn(
          "font-semibold truncate max-w-[120px]",
          size === "sm" && "text-sm",
          size === "md" && "text-base",
          size === "lg" && "text-lg",
          variant === "white" ? "text-white" : "text-primary"
        )}>
          {customText || "Prismicx"}
        </span>
      )}
    </div>
  );
};

export default PrismicxLogo;
