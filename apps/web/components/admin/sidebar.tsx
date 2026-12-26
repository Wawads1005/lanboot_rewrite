"use client";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@lanboot/ui/components/sidebar";
import { HardDriveIcon, LayoutGridIcon, type LucideIcon } from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import { usePathname } from "next/navigation";

interface Group {
  label: string;
  links: GroupLink[];
}

interface GroupLink {
  label: string;
  href: Route;
  icon: LucideIcon;
}

const groups: Group[] = [
  {
    label: "General",
    links: [{ label: "Overview", href: "/admin", icon: LayoutGridIcon }],
  },
  {
    label: "Resources",
    links: [{ label: "Storage", href: "/admin/storage", icon: HardDriveIcon }],
  },
];

function AdminSidebar() {
  const pathname = usePathname();

  return (
    <Sidebar collapsible="icon">
      <SidebarContent>
        {groups.map((group) => {
          return (
            <SidebarGroup key={group.label}>
              <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {group.links.map((link) => {
                    const isActive = link.href === pathname;

                    return (
                      <SidebarMenuItem key={link.href}>
                        <SidebarMenuButton
                          isActive={isActive}
                          tooltip={link.label}
                          render={
                            <Link href={link.href}>
                              <link.icon />
                              <span>{link.label}</span>
                            </Link>
                          }
                        />
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          );
        })}
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  );
}

export { AdminSidebar };
