import { Suspense } from "react";
import Logo from "@/components/logo";
import Avatar from "./avatar";
import Notifications from "./notifications";

export default function Navbar() {
  return (
    <nav className="container mx-auto flex items-center gap-2">
      <Logo className="mr-auto" />

      <Suspense>
        <Notifications />
      </Suspense>
      <Suspense>
        <Avatar />
      </Suspense>
    </nav>
  );
}
