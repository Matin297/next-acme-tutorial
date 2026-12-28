"use client";

import { useQueryClient } from "@tanstack/react-query";
import { signOut } from "@/app/(auth)/actions";
import LinkButton from "@/components/link-button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { TProfile } from "@/features/profile/types";
import { getNameInitials } from "@/lib/utils";

export default function AvatarMenu({ profile }: { profile: TProfile }) {
  const queryClient = useQueryClient();

  function handleLogout() {
    queryClient.cancelQueries();
    queryClient.clear();
    signOut();
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant="ghost" size="icon" className="rounded-full">
            <Avatar>
              <AvatarImage src="" alt={profile?.name} />
              <AvatarFallback>{getNameInitials(profile?.name)}</AvatarFallback>
            </Avatar>
          </Button>
        }
      />
      <DropdownMenuContent className="w-32">
        <DropdownMenuGroup>
          <DropdownMenuItem>
            <LinkButton size="xs" variant="ghost" href="/dashboard/profile">
              Profile
            </LinkButton>
          </DropdownMenuItem>
          <DropdownMenuItem>
            <LinkButton size="xs" variant="ghost" href="/">
              Settings
            </LinkButton>
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={handleLogout} variant="destructive">
            Log out
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
