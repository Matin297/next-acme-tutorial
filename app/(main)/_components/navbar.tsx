import { Suspense } from "react";
import Logo from "@/components/logo";
import AvatarWrapper from "./avatar-wrapper";

export default function Navbar() {
  return (
    <nav className="container mx-auto flex items-center justify-between gap-5">
      <Logo />
      <Suspense>
        <AvatarWrapper />
      </Suspense>
    </nav>
  );
}
