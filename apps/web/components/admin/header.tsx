"use client";

import { Separator } from "@lanboot/ui/components/separator";
import { SidebarTrigger } from "@lanboot/ui/components/sidebar";

function AdminHeader() {
  return (
    <header className="sticky inset-x-0 top-0 flex h-(--header-height) items-center gap-4 border-b bg-background px-4 md:px-8">
      <div className="flex items-center gap-2">
        <SidebarTrigger className="ml-0 md:-ml-4" />
        <Separator orientation="vertical" />
      </div>
    </header>
  );
}

export { AdminHeader };
