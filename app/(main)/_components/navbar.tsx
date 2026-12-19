import { Suspense } from "react";
import Logo from "@/components/logo";
import Avatar from "./avatar";

export default function Navbar() {
  return (
    <nav className="container mx-auto flex items-center gap-2">
      <Logo className="mr-auto" />

      <Suspense>
        <Avatar />
      </Suspense>
    </nav>
  );
}
