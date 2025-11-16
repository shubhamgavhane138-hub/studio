import { cn } from "@/lib/utils";

export function AppLogo({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 100 100"
      className={cn("text-primary", className)}
      fill="none"
    >
      {/* Outer Circle */}
      <circle cx="50" cy="50" r="48" stroke="currentColor" strokeWidth="3" />

      {/* Simplified Cow */}
      <path
        fill="currentColor"
        d="M35,60 Q40,55 50,60 T65,60 Q60,75 50,75 T35,60"
        className="text-white"
      />
      <path
        stroke="currentColor"
        strokeWidth="2"
        d="M40,65 Q42,63 45,65"
        className="text-primary-foreground"
      />
       <path
        stroke="currentColor"
        strokeWidth="2"
        d="M55,65 Q58,63 60,65"
        className="text-primary-foreground"
      />

      {/* Simplified Field */}
      <path
        fill="currentColor"
        d="M20,75 H80 L75,85 H25Z"
        className="text-green-500"
      />
      
      {/* Simplified Sun */}
      <circle cx="70" cy="45" r="8" fill="currentColor" className="text-yellow-400" />
      
      {/* Simplified Wheat/Hay */}
       <path
        stroke="currentColor"
        strokeWidth="1.5"
        d="M70,60 V75 M75,60 V75 M65,60 V75"
        className="text-yellow-600"
      />
    </svg>
  );
}
