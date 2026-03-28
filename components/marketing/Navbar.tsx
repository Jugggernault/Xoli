"use client";

import Link from "next/link";
import * as React from "react";
import { cn } from "@/lib/utils";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { LayoutDashboard, CreditCard, LogOut } from "lucide-react";
import { MenuIcon } from "@/components/ui/menu";
import { SettingsIcon } from "@/components/ui/settings";
import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";

export function Navbar() {
  const { data: session, isPending } = authClient.useSession();
  const [isScrolled, setIsScrolled] = React.useState(false);
  const [userMenuOpen, setUserMenuOpen] = React.useState(false);
  const userMenuCloseTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const openUserMenu = () => {
    if (userMenuCloseTimer.current) clearTimeout(userMenuCloseTimer.current);
    setUserMenuOpen(true);
  };
  const closeUserMenu = () => {
    userMenuCloseTimer.current = setTimeout(() => setUserMenuOpen(false), 400);
  };
  const router = useRouter();

  React.useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleSignOut = async () => {
    await authClient.signOut();
    router.refresh();
  };

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full transition-all duration-300 border-b",
        isScrolled
          ? "bg-background/80 backdrop-blur-md supports-backdrop-filter:bg-background/60"
          : "bg-background border-transparent"
      )}
    >
      <div className="container flex h-16 items-center justify-between mx-auto md:px-0 px-4">
        {/* Left Section: Logo */}
        <div className="flex items-center gap-2">
          <Link href="/" className="flex items-center gap-2">
            <span className="font-gluten text-2xl font-bold">xoli</span>
          </Link>
        </div>

        {/* Center Section: Desktop Navigation */}
        <div className="hidden md:flex items-center justify-center flex-1  ">
          <NavigationMenu>
            <NavigationMenuList>
              <NavigationMenuItem>
                <NavigationMenuLink render={<Link href="/pricing" />} className={navigationMenuTriggerStyle()}>
                  Tarifs
                </NavigationMenuLink>
              </NavigationMenuItem>
              <NavigationMenuItem>
                <NavigationMenuLink render={<Link href="/about" />} className={navigationMenuTriggerStyle()}>
                  À propos
                </NavigationMenuLink>
              </NavigationMenuItem>
              <NavigationMenuItem>
                <NavigationMenuLink render={<Link href="/contact" />} className={navigationMenuTriggerStyle()}>
                  Contact
                </NavigationMenuLink>
              </NavigationMenuItem>
              <NavigationMenuItem>
                <NavigationMenuTrigger>Légal</NavigationMenuTrigger>
                <NavigationMenuContent>
                  <ul className="grid w-100 gap-3 p-4 md:w-125 md:grid-cols-2 lg:w-150">
                    <ListItem href="/privacy" title="Confidentialité">
                      Notre politique de confidentialité et de protection des données.
                    </ListItem>
                    <ListItem href="/terms" title="Conditions d'utilisation">
                      Les règles et conditions d'utilisation de nos services.
                    </ListItem>
                  </ul>
                </NavigationMenuContent>
              </NavigationMenuItem>
            </NavigationMenuList>
          </NavigationMenu>
        </div>

        {/* Right Section: Auth & Mobile Menu */}
        <div className="flex items-center gap-4">
          {/* Desktop Auth Buttons */}
          <div className="hidden md:flex items-center gap-4">
            {isPending ? (
               <div className="h-9 w-24 animate-pulse rounded bg-muted"></div>
            ) : session ? (
              <div className="flex items-center gap-2">
                <Link 
                  href="/dashboard"
                  className={cn(buttonVariants({ variant: "ghost" }), "gap-2")} 
                 >
                    <LayoutDashboard className="h-4 w-4" />
                    Dashboard
                </Link>
                <div
                  onMouseEnter={openUserMenu}
                  onMouseLeave={closeUserMenu}
                >
                <DropdownMenu open={userMenuOpen} onOpenChange={setUserMenuOpen}>
                  <DropdownMenuTrigger className="rounded-full outline-none">
                    <Avatar className="h-8 w-8 cursor-pointer hover:opacity-80 transition-opacity">
                        <AvatarImage src={session.user?.image || ""} alt={session.user?.name || ""} />
                        <AvatarFallback>{session.user?.name?.charAt(0) || "U"}</AvatarFallback>
                    </Avatar>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-56" align="end">
                    <DropdownMenuGroup>
                      <DropdownMenuLabel className="font-normal">
                        <div className="flex flex-col space-y-1">
                          <p className="text-sm font-medium leading-none">{session.user?.name}</p>
                          <p className="text-xs leading-none text-muted-foreground">
                            {session.user?.email}
                          </p>
                        </div>
                      </DropdownMenuLabel>
                    </DropdownMenuGroup>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem className="p-0">
                      <Link href="/dashboard/company" className="flex w-full items-center px-2 py-1.5 cursor-pointer">
                        <SettingsIcon size={16} className="mr-2" />
                        Société
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem className="p-0">
                      <Link href="/dashboard/payments" className="flex w-full items-center px-2 py-1.5 cursor-pointer">
                        <CreditCard className="mr-2 h-4 w-4" />
                        Paiements
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleSignOut} className="text-destructive focus:text-destructive cursor-pointer">
                      <LogOut className="mr-2 h-4 w-4" />
                      Logout
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                </div>
              </div>
            ) : (
              <>
                <Link href="/login" className={buttonVariants({ variant: "ghost" })}>
                  Connexion
                </Link>
                <Link href="/signup" className={buttonVariants()}>
                  Commencer
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Trigger */}
          <div className="md:hidden">
            <Sheet>
              <SheetTrigger className={buttonVariants({ variant: "ghost", size: "icon" })}>
                  <MenuIcon size={24} />
                  <span className="sr-only">Toggle menu</span>
              </SheetTrigger>
              <SheetContent side="right">
                <SheetHeader>
                  <SheetTitle className="font-gluten text-left text-2xl font-bold">xoli</SheetTitle>
                </SheetHeader>
                <div className="flex flex-col gap-6 py-6 h-full">
                  <div className="flex flex-col gap-4">
                    <Link href="/#pricing" className="text-lg font-medium hover:text-primary transition-colors">
                      Tarifs
                    </Link>
                    <Link href="/about" className="text-lg font-medium hover:text-primary transition-colors">
                      À propos
                    </Link>
                    <Link href="/contact" className="text-lg font-medium hover:text-primary transition-colors">
                      Contact
                    </Link>
                    <div className="flex flex-col gap-2">
                        <span className="text-lg font-medium text-muted-foreground">Légal</span>
                        <Link href="/privacy" className="pl-4 text-base hover:text-primary transition-colors">
                            Confidentialité
                        </Link>
                        <Link href="/terms" className="pl-4 text-base hover:text-primary transition-colors">
                            Conditions d'utilisation
                        </Link>
                         <Link href="/cookies" className="pl-4 text-base hover:text-primary transition-colors">
                            Cookies
                        </Link>
                    </div>
                  </div>
                  
                  <div className="mt-auto">
                    <div className="h-px bg-border my-4" />
                     {isPending ? (
                        <div className="h-9 w-full animate-pulse rounded bg-muted"></div>
                     ) : session ? (
                        <div className="flex flex-col gap-2">
                             <div className="flex items-center gap-3 mb-2 p-2 rounded-lg bg-muted/50">
                                <Avatar className="h-10 w-10">
                                    <AvatarImage src={session.user?.image || ""} alt={session.user?.name || ""} />
                                    <AvatarFallback>{session.user?.name?.charAt(0) || "U"}</AvatarFallback>
                                </Avatar>
                                <div className="flex flex-col overflow-hidden">
                                    <span className="font-medium truncate">{session.user?.name}</span>
                                    <span className="text-xs text-muted-foreground truncate">{session.user?.email}</span>
                                </div>
                            </div>
                            <Link href="/dashboard" className={cn(buttonVariants({ variant: "secondary" }), "w-full justify-start")}>
                                <LayoutDashboard className="mr-2 h-4 w-4" />
                                Dashboard
                            </Link>
                            <Link href="/dashboard/company" className={cn(buttonVariants({ variant: "ghost" }), "w-full justify-start")}>
                                <SettingsIcon size={16} className="mr-2" />
                                Société
                            </Link>
                            <Link href="/dashboard/payments" className={cn(buttonVariants({ variant: "ghost" }), "w-full justify-start")}>
                                <CreditCard className="mr-2 h-4 w-4" />
                                Paiements
                            </Link>
                            <Button onClick={handleSignOut} className="w-full justify-start text-destructive hover:text-destructive hover:bg-destructive/10" variant="ghost">
                                <LogOut className="mr-2 h-4 w-4" />
                                Logout
                            </Button>
                        </div>
                     ) : (
                        <div className="flex flex-col gap-2">
                            <Link href="/login" className={cn(buttonVariants({ variant: "outline" }), "w-full")}>
                                Connexion
                            </Link>
                            <Link href="/signup" className={cn(buttonVariants(), "w-full")}>
                                Commencer gratuitement
                            </Link>
                        </div>
                     )}
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}

const ListItem = React.forwardRef<
  React.ElementRef<"a">,
  React.ComponentPropsWithoutRef<"a"> & { title: string; href: string }
>(({ className, title, children, href, ...props }, ref) => {
  return (
    <li>
      <NavigationMenuLink
        render={<Link href={href} />}
        data-slot="navigation-menu-link"
        className={cn(
          "block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground",
          className
        )}
        {...props}
      >
        <div className="text-sm font-medium leading-none">{title}</div>
        <p className="line-clamp-2 text-sm leading-snug text-muted-foreground">
          {children}
        </p>
      </NavigationMenuLink>
    </li>
  );
});
ListItem.displayName = "ListItem";
