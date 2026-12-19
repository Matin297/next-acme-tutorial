import { GlobeAltIcon } from "@heroicons/react/24/solid";
import { cn } from "@/lib/utils";

export default function Logo({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <GlobeAltIcon className="w-10 h-10" />
      <p className="text-3xl font-extrabold">Acme</p>
    </div>
  );
}
