"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  Bot,
  CalendarClock,
  ChartColumnBig,
  Clapperboard,
  Layers3,
  Sparkles,
} from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";

const navigation = [
  {
    title: "Overview",
    href: "/dashboard",
    icon: Layers3,
    badge: "Live",
  },
  {
    title: "Analytics",
    href: "/dashboard/analytics",
    icon: ChartColumnBig,
    badge: "7d",
  },
  {
    title: "Posts",
    href: "/dashboard/posts",
    icon: CalendarClock,
    badge: "Queue",
  },
];

const quickStats = [
  { label: "Render model", value: "Veo 3.1" },
  { label: "Queue health", value: "4 active" },
  { label: "Posting window", value: "14:00-19:00 UTC" },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <Sidebar variant="inset" collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              isActive
              tooltip="Studio dashboard"
              render={<Link href="/dashboard" />}
            >
              <div className="flex size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                <Clapperboard />
              </div>
              <div className="grid flex-1 text-left leading-tight">
                <span className="truncate font-medium">Lawrence Studio</span>
                <span className="truncate text-xs text-sidebar-foreground/70">
                  Video operations
                </span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Workspace</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navigation.map((item) => {
                const Icon = item.icon;
                const isActive =
                  item.href === "/dashboard"
                    ? pathname === item.href
                    : pathname.startsWith(item.href);

                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      render={<Link href={item.href} />}
                      isActive={isActive}
                      tooltip={item.title}
                    >
                      <Icon />
                      <span>{item.title}</span>
                    </SidebarMenuButton>
                    <SidebarMenuBadge>{item.badge}</SidebarMenuBadge>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Control Notes</SidebarGroupLabel>
          <SidebarGroupContent>
            <div className="flex flex-col gap-2 px-2 text-xs text-sidebar-foreground/70 group-data-[collapsible=icon]:hidden">
              {quickStats.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-lg border border-sidebar-border/80 bg-sidebar-accent/30 p-3"
                >
                  <p className="text-[10px] uppercase tracking-[0.18em] text-sidebar-foreground/50">
                    {stat.label}
                  </p>
                  <p className="mt-1 text-sm text-sidebar-foreground">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Shortcuts</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  render={<Link href="/" />}
                  tooltip="Open generator"
                >
                  <Bot />
                  <span>Generator surface</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton
                  render={
                    <a
                      href="https://context7.com/websites/ui_shadcn"
                      target="_blank"
                      rel="noreferrer"
                    />
                  }
                  tooltip="Open shadcn reference"
                >
                  <Sparkles />
                  <span>Shadcn reference</span>
                  <ArrowUpRight className="ml-auto" />
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" tooltip="Operator profile">
              <Avatar className="size-8">
                <AvatarFallback>LS</AvatarFallback>
              </Avatar>
              <div className="grid flex-1 text-left leading-tight">
                <span className="truncate font-medium">Lawrence Studio</span>
                <span className="truncate text-xs text-sidebar-foreground/70">
                  Operator session
                </span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
