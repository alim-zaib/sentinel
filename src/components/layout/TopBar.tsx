"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { Menu, Search, Settings, LogOut, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { useStockSearch } from "@/hooks/use-stock-search";

interface TopBarProps {
  onMenuClick: () => void;
  user: { name: string | null; email: string } | null;
}

export function TopBar({ onMenuClick, user }: TopBarProps) {
  const router = useRouter();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const { data: searchResults, isLoading: searchLoading } = useStockSearch(debouncedQuery);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(searchQuery), 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    if (!searchOpen) {
      setSearchQuery("");
      setDebouncedQuery("");
    }
  }, [searchOpen]);

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : user?.email?.[0]?.toUpperCase() ?? "?";

  return (
    <>
      <header className="flex h-14 items-center gap-4 border-b border-zinc-800 bg-zinc-950 px-4">
        {/* Mobile menu button */}
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-zinc-400 hover:text-white lg:hidden"
          onClick={onMenuClick}
        >
          <Menu className="h-5 w-5" />
        </Button>

        {/* Search bar */}
        <button
          onClick={() => setSearchOpen(true)}
          className="flex h-9 flex-1 items-center gap-2 rounded-md border border-zinc-800 bg-zinc-900 px-3 text-sm text-zinc-500 transition-colors duration-150 hover:border-zinc-700 hover:text-zinc-400 lg:max-w-md"
        >
          <Search className="h-4 w-4 shrink-0" />
          <span>Search stocks...</span>
          <kbd className="ml-auto hidden rounded border border-zinc-700 bg-zinc-800 px-1.5 py-0.5 text-[10px] font-medium text-zinc-400 sm:inline-block">
            ⌘K
          </kbd>
        </button>

        {/* User dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-zinc-800">
            <Avatar className="h-8 w-8">
              <AvatarFallback className="bg-zinc-700 text-xs text-zinc-300">
                {initials}
              </AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="w-48 border-zinc-800 bg-zinc-900"
          >
            <div className="px-2 py-1.5">
              <p className="text-sm font-medium text-zinc-200">
                {user?.name || "User"}
              </p>
              <p className="text-xs text-zinc-500">{user?.email}</p>
            </div>
            <DropdownMenuSeparator className="bg-zinc-800" />
            <DropdownMenuItem
              onClick={() => router.push("/settings")}
              className="text-zinc-300 focus:bg-zinc-800 focus:text-white"
            >
              <Settings className="mr-2 h-4 w-4" />
              Settings
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="text-zinc-300 focus:bg-zinc-800 focus:text-white"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </header>

      {/* Command palette for search */}
      <CommandDialog open={searchOpen} onOpenChange={setSearchOpen}>
        <CommandInput
          placeholder="Search stocks by name or ticker..."
          value={searchQuery}
          onValueChange={setSearchQuery}
        />
        <CommandList>
          {searchLoading && (
            <div className="flex items-center justify-center py-6">
              <Loader2 className="h-5 w-5 animate-spin text-zinc-500" />
            </div>
          )}

          {!searchLoading && debouncedQuery && (!searchResults || searchResults.length === 0) && (
            <CommandEmpty>No stocks found for &ldquo;{debouncedQuery}&rdquo;</CommandEmpty>
          )}

          {!searchLoading && !debouncedQuery && (
            <div className="py-6 text-center text-sm text-zinc-500">
              Type to search for stocks and ETFs
            </div>
          )}

          {searchResults && searchResults.length > 0 && (
            <CommandGroup heading="Results">
              {searchResults.map((result) => (
                <CommandItem
                  key={result.ticker}
                  value={`${result.ticker} ${result.name}`}
                  onSelect={() => {
                    router.push(`/stock/${result.ticker}`);
                    setSearchOpen(false);
                  }}
                  className="flex items-center justify-between gap-4 px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <span className="min-w-[60px] font-mono text-sm font-semibold text-zinc-100">
                      {result.ticker}
                    </span>
                    <span className="text-sm text-zinc-400">{result.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant="secondary"
                      className="bg-zinc-800 text-xs text-zinc-400"
                    >
                      {result.type}
                    </Badge>
                    <span className="text-xs text-zinc-600">
                      {result.exchange}
                    </span>
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          )}
        </CommandList>
      </CommandDialog>
    </>
  );
}
