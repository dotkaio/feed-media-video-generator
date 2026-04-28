"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Search } from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SidebarTrigger } from "@/components/ui/sidebar";

const pageTitles: Record<string, string> = {
  "/dashboard": "Overview",
  "/dashboard/analytics": "Analytics",
  "/dashboard/posts": "Posts",
};

export function DashboardHeader() {
  const pathname = usePathname();
  const currentPage = pageTitles[pathname] ?? "Overview";

  return (
    <header className="sticky top-0 z-20 border-b border-border/70 bg-background/90 backdrop-blur">
      <div className="flex flex-col gap-4 px-4 py-4 md:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <SidebarTrigger />
            <div>
              <p className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                Feed media video generator
              </p>
              <h1 className="text-2xl font-semibold tracking-tight">
                Creator dashboard
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Badge variant="secondary">Operator mode</Badge>
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link href="/" />}
            >
              Open generator
              <ArrowUpRight data-icon="inline-end" />
            </Button>
            <div className="hidden items-center gap-2 rounded-full border border-border/70 px-3 py-1.5 md:flex">
              <Avatar className="size-7">
                <AvatarFallback>LS</AvatarFallback>
              </Avatar>
              <div className="text-sm leading-tight">
                <p className="font-medium">Lawrence Studio</p>
                <p className="text-muted-foreground">Operations</p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink render={<Link href="/dashboard" />}>
                  Dashboard
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>{currentPage}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>

          <div className="relative w-full lg:max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-9"
              placeholder="Search jobs, posts, or metrics"
            />
          </div>
        </div>
      </div>
    </header>
  );
}
