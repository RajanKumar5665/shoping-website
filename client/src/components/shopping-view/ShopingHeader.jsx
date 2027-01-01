import { useClerk } from "@clerk/react";
import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { Package, Menu, Search, UserRound } from "lucide-react";
import { Button } from "../ui/button";
import { Sheet, SheetTrigger, SheetContent } from "../ui/sheet";
import { useSelector } from "react-redux";
import { shoppingViewHeaderMenuItems } from "@/config";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { ShoppingCart } from "lucide-react";
import { Avatar, AvatarFallback } from "../ui/avatar";

import { UserCog } from "lucide-react";
import { LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { logoutUser } from "@/store/auth-slice";
import { Separator } from "../ui/separator";
import CartWrapper from "./CartWrapper";
import { useState } from "react";
import { fetchCartItem } from "@/store/shop/cart";

import { useLocation } from "react-router-dom";

function MenuItems({ onSelect }) {
  return (
    <nav className="flex flex-col gap-5 lg:flex-row lg:items-center">
      {shoppingViewHeaderMenuItems.filter(item => item.id !== "search").map(item => (
        <Link key={item.id} onClick={onSelect}
          className="relative w-fit text-sm font-medium hover:text-rose-800 after:absolute after:-bottom-1 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-current motion-safe:after:transition-transform hover:after:scale-x-100"
          to={item.path === "/shop/listing" && item.id !== "products"
            ? item.path + "?categories=" + item.id : item.path}>
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

const clerkEnabled = Boolean(import.meta.env.VITE_CLERK_PUBLISHABLE_KEY);

function ClerkAccount() {
  const clerk = useClerk();
  return <DropdownMenuItem onSelect={() => clerk.openUserProfile()}>
    <UserRound className="mr-2 h-4 w-4" /> Manage profile
  </DropdownMenuItem>;
}

function HeaderRightContent() {
  const { pathname, search } = useLocation();
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const { cartItems } = useSelector((state) => state.cartSlice);
  const [searchOpen,setSearchOpen] = useState(false);
  const [openCartSheet, setOpenCartSheet] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  function handleLogout() {
    if (import.meta.env.VITE_CLERK_PUBLISHABLE_KEY) return window.Clerk.signOut();
    dispatch(logoutUser());
  }

  useEffect(() => {
    const userId = user?._id || user?.userId || user?.id;
    if (userId) {
      dispatch(fetchCartItem(userId));
    }
  }, [dispatch, user]);

  return (
    <div className="flex items-center gap-2 sm:gap-3">
      <div className="relative">
        <button aria-label="Search products" aria-expanded={searchOpen} onClick={()=>setSearchOpen(!searchOpen)} className="grid size-9 place-items-center"><Search size={20}/></button>
        {searchOpen && <form role="search" className="search-expand absolute right-[-3.5rem] top-full z-10 mt-2 flex w-[min(80vw,21rem)] gap-2 rounded-full border bg-white p-2 shadow-lg sm:right-0"
          onBlur={e=>{if (!e.currentTarget.contains(e.relatedTarget) && e.relatedTarget!==e.currentTarget.previousElementSibling) setSearchOpen(false);}}
          onKeyDown={e=>{if(e.key==="Escape"){e.currentTarget.previousElementSibling.focus();setSearchOpen(false);}}}
          onSubmit={e=>{e.preventDefault(); const word=new FormData(e.currentTarget).get("keyword").trim(); navigate("/shop/search?keyword="+encodeURIComponent(word));setSearchOpen(false);}}>
          <input autoFocus name="keyword" aria-label="Product, brand or category" placeholder="Product, brand or category" className="min-w-0 flex-1 rounded-full px-3 text-sm"/>
          <button aria-label="Submit search" className="rounded-full bg-[#52172a] p-2 text-white"><Search size={17}/></button>
        </form>}
      </div>
      {!isAuthenticated ? (
        <button type="button" aria-label="Sign in" aria-haspopup="dialog"
          onClick={() => navigate({ pathname, search }, {
            replace: true, state: { signIn: true, from: { pathname, search } },
          })}
          className="flex items-center gap-2 rounded-full bg-[#52172a] px-3 py-2 text-sm font-medium text-white sm:px-5">
          <UserRound className="hidden sm:block" size={18} /><span>Sign in</span>
        </button>
      ) : <>
      <Sheet open={openCartSheet} onOpenChange={setOpenCartSheet}>
        <Button
          onClick={() => setOpenCartSheet(true)}
          variant="ghost"
          size="icon"
          className="relative"
        >
          <ShoppingCart className="w-6 h-6" />
           <span className="absolute top-[-5px] right-[2px] font-bold text-sm">
            {cartItems?.items?.length || 0}
          </span>
          <span className="sr-only">Shopping Cart</span>
        </Button>
        <CartWrapper
          setOpenCartSheet={setOpenCartSheet}
          cartItems={cartItems?.items?.length > 0 ? cartItems.items : []}
        />
      </Sheet>
      <DropdownMenu>
        <DropdownMenuTrigger aria-label="My profile">
          <Avatar className="h-9 w-9 border border-border">
            <AvatarFallback className="bg-primary text-primary-foreground font-semibold cursor-pointer">
              {user?.userName?.charAt(0)?.toUpperCase() || "U"}
            </AvatarFallback>
          </Avatar>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel>
            Logged in as {user?.userName || "User"}
          </DropdownMenuLabel>
          <Separator />
          {clerkEnabled && <ClerkAccount />}
          <DropdownMenuItem onClick={() => navigate("/shop/account")}>
            <UserCog className="mr-2 h-4 w-4" />
            Account
          </DropdownMenuItem>
          <Separator />
          <DropdownMenuItem onClick={() => navigate("/shop/account?tab=orders")}>
            <Package className="mr-2 h-4 w-4" /> Track orders
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleLogout}>
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      </>}
    </div>
  );
}

export default function ShopingHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-[72px] max-w-[1500px] items-center justify-between gap-1 px-2 sm:gap-3 sm:px-4 lg:px-10">
        <Link to="/shop/home" className="flex items-center gap-2 font-serif text-lg sm:text-2xl font-bold tracking-tight text-[#52172a]">
          <span className="hidden size-8 sm:grid place-items-center rounded-t-full bg-[#52172a] font-serif text-xl italic text-rose-50">E</span> ECommerce
        </Link>
        <div className="hidden lg:block"><MenuItems /></div>
        <div className="flex items-center gap-2 sm:gap-3">
          <HeaderRightContent />
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger className="lg:hidden" aria-label="Open menu"><Menu /></SheetTrigger>
            <SheetContent side="left" className="w-64 pt-14">
              <MenuItems onSelect={() => setOpen(false)} />
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
