"use client";

import { useState } from "react";
import { Bell, ChevronDown } from "lucide-react";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

export function AdvertiserNavbar() {
  const [notifications] = useState([
    { id: 1, text: "New campaign approved" },
    { id: 2, text: "Your budget is running low" },
  ]);

  return (
    <div className="flex items-center justify-end px-6 h-16 bg-background border-b">
      {/* Notifications */}
      <DropdownMenu>
        <DropdownMenuTrigger className="relative mr-4">
          <Bell className="w-5 h-5 text-muted-foreground" />
          {notifications.length > 0 && (
            <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-primary" />
          )}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-64">
          {notifications.length === 0 ? (
            <DropdownMenuItem disabled>No notifications</DropdownMenuItem>
          ) : (
            notifications.map((n) => (
              <DropdownMenuItem key={n.id}>{n.text}</DropdownMenuItem>
            ))
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* User Menu */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="gap-2">
            John Doe <ChevronDown className="w-4 h-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem>Edit Profile</DropdownMenuItem>
          <DropdownMenuItem className="text-destructive">Logout</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
