"use client";

import Logo from "@/components/Logo";
import ThemeSwitcher from "@/components/ThemeSwitcher";
import config from "@/config/config.json";
import menu from "@/config/menu.json";
import { useCart } from "@/partials/CartProvider";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { useEffect } from "react";
import Image from "next/image";
import { HiOutlineShoppingBag, HiOutlineXMark } from "react-icons/hi2";

//  child navigation link interface
export interface IChildNavigationLink {
  name: string;
  url: string;
}

// navigation link interface
export interface INavigationLink {
  name: string;
  url: string;
  hasChildren?: boolean;
  children?: IChildNavigationLink[];
}

const Header = () => {
  // distructuring the main menu from menu object
  const { main }: { main: INavigationLink[] } = menu;
  const { navigation_button, settings } = config;
  const { items, itemCount, subtotal, isOpen, removeFromBag, setIsOpen } =
    useCart();
  // get current path
  const pathname = usePathname();

  // scroll to top on route change
  useEffect(() => {
    window.scroll(0, 0);
  }, [pathname]);

  return (
    <header
      className={`header z-30 ${settings.sticky_header && "sticky top-0"}`}
    >
      <nav className="navbar container">
        {/* logo */}
        <div className="order-0">
          <Logo />
        </div>
        {/* navbar toggler */}
        <input id="nav-toggle" type="checkbox" className="hidden" />
        <label
          htmlFor="nav-toggle"
          className="order-3 cursor-pointer flex items-center lg:hidden text-text-dark dark:text-white lg:order-1"
        >
          <svg
            id="show-button"
            className="h-6 fill-current block"
            viewBox="0 0 20 20"
          >
            <title>Menu Open</title>
            <path d="M0 3h20v2H0V3z m0 6h20v2H0V9z m0 6h20v2H0V0z"></path>
          </svg>
          <svg
            id="hide-button"
            className="h-6 fill-current hidden"
            viewBox="0 0 20 20"
          >
            <title>Menu Close</title>
            <polygon
              points="11 9 22 9 22 11 11 11 11 22 9 22 9 11 -2 11 -2 9 9 9 9 -2 11 -2"
              transform="rotate(45 10 10)"
            ></polygon>
          </svg>
        </label>
        {/* /navbar toggler */}

        <ul
          id="nav-menu"
          className="navbar-nav order-3 hidden w-full pb-6 lg:order-1 lg:flex lg:w-auto lg:space-x-2 lg:pb-0 xl:space-x-8"
        >
          {main.map((menu, i) => (
            <React.Fragment key={`menu-${i}`}>
              {menu.hasChildren ? (
                <li className="nav-item nav-dropdown group relative">
                  <input
                    type="checkbox"
                    id={`submenu-${menu.name}`}
                    className="peer hidden lg:hidden"
                  />
                  <label
                    htmlFor={`submenu-${menu.name}`}
                    className={`nav-link inline-flex items-center ${
                      menu.children?.map(({ url }) => url).includes(pathname) ||
                      menu.children
                        ?.map(({ url }) => `${url}/`)
                        .includes(pathname)
                        ? "active"
                        : ""
                    }`}
                  >
                    {menu.name}
                    <svg className="h-4 w-4 fill-current" viewBox="0 0 20 20">
                      <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                    </svg>
                  </label>
                  <ul className="nav-dropdown-list hidden peer-checked:block lg:invisible lg:absolute lg:block lg:opacity-0 lg:group-hover:visible lg:group-hover:opacity-100">
                    {menu.children?.map((child, i) => (
                      <li className="nav-dropdown-item" key={`children-${i}`}>
                        <Link
                          href={child.url}
                          className={`nav-dropdown-link block ${
                            (pathname === `${child.url}/` ||
                              pathname === child.url) &&
                            "active"
                          }`}
                        >
                          {child.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </li>
              ) : (
                <li className="nav-item">
                  <Link
                    href={menu.url}
                    className={`nav-link block ${
                      (pathname === `${menu.url}/` || pathname === menu.url) &&
                      "active"
                    }`}
                  >
                    {menu.name}
                  </Link>
                </li>
              )}
            </React.Fragment>
          ))}
          {navigation_button.enable && (
            <li className="mt-4 inline-block lg:hidden">
              <Link
                className="btn btn-outline-primary btn-sm"
                href={navigation_button.link}
                target={
                  navigation_button.link.startsWith("http") ? "_blank" : "_self"
                }
                rel={
                  navigation_button.link.startsWith("http")
                    ? "noopener noreferrer"
                    : undefined
                }
              >
                {navigation_button.label}
              </Link>
            </li>
          )}
        </ul>
        <div className="order-1 ml-auto flex items-center md:order-2 lg:ml-0">
          {settings.search && (
            <button
              className="border-border text-text-dark hover:text-primary dark:border-darkmode-border mr-5 inline-block border-r pr-5 text-xl dark:text-white dark:hover:text-darkmode-primary"
              aria-label="Search"
              data-search-trigger
            >
              Search
            </button>
          )}
          {settings.theme_switcher && <ThemeSwitcher className="mr-5" />}
          <button
            aria-label={`Open shopping bag, ${itemCount} items`}
            className="relative inline-flex items-center gap-2 text-sm font-semibold text-text-dark transition hover:text-primary dark:text-white"
            onClick={() => setIsOpen(true)}
            type="button"
          >
            <HiOutlineShoppingBag aria-hidden="true" className="text-xl" />
            <span className="hidden sm:inline">Bag</span>
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] text-white">
              {itemCount}
            </span>
          </button>
          {navigation_button.enable && (
            <Link
              className="btn btn-primary btn-sm ml-5 hidden rounded-full lg:inline-block"
              href={navigation_button.link}
              target={
                navigation_button.link.startsWith("http") ? "_blank" : "_self"
              }
              rel={
                navigation_button.link.startsWith("http")
                  ? "noopener noreferrer"
                  : undefined
              }
            >
              {navigation_button.label}
            </Link>
          )}
        </div>
      </nav>
      {isOpen && (
        <div className="fixed inset-0 z-50">
          <button
            aria-label="Close shopping bag"
            className="absolute inset-0 h-full w-full bg-black/40"
            onClick={() => setIsOpen(false)}
            type="button"
          />
          <aside
            aria-label="Shopping bag"
            aria-modal="true"
            className="absolute top-0 right-0 flex h-full w-full max-w-md flex-col bg-body p-6 shadow-2xl"
            role="dialog"
          >
            <div className="flex items-center justify-between border-b border-border pb-5">
              <div>
                <h2 className="text-2xl font-medium text-text-dark">
                  Your bag
                </h2>
                <p className="mt-1 text-sm text-text-light">
                  {itemCount} {itemCount === 1 ? "item" : "items"}
                </p>
              </div>
              <button
                aria-label="Close shopping bag"
                className="rounded-full p-2 text-2xl text-text-dark hover:bg-light"
                onClick={() => setIsOpen(false)}
                type="button"
              >
                <HiOutlineXMark aria-hidden="true" />
              </button>
            </div>
            {items.length > 0 ? (
              <>
                <ul className="flex-1 divide-y divide-border overflow-y-auto">
                  {items.map((item) => (
                    <li
                      className="flex gap-4 py-5"
                      key={`${item.id}-${item.size ?? "default"}`}
                    >
                      <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-lg bg-light">
                        <Image
                          src={item.image}
                          alt={item.alt}
                          fill
                          unoptimized
                          sizes="80px"
                          className="object-cover"
                        />
                      </div>
                      <div className="flex flex-1 items-start justify-between gap-3">
                        <div>
                          <h3 className="font-semibold text-text-dark">
                            {item.name}
                          </h3>
                          <p className="mt-1 text-sm text-text-light">
                            Qty {item.quantity}
                          </p>
                          {item.size && (
                            <p className="mt-1 text-sm text-text-light">
                              Size {item.size}
                            </p>
                          )}
                          <button
                            className="mt-2 text-xs text-text-light underline hover:text-primary"
                            onClick={() => removeFromBag(item.id, item.size)}
                            type="button"
                          >
                            Remove
                          </button>
                        </div>
                        <p className="text-sm font-semibold text-text-dark">
                          ${(item.price * item.quantity).toFixed(2)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
                <div className="border-t border-border pt-5">
                  <div className="flex justify-between text-base font-semibold text-text-dark">
                    <span>Subtotal</span>
                    <span>${subtotal.toFixed(2)}</span>
                  </div>
                  <p className="mt-3 text-xs leading-5 text-text-light">
                    Checkout is not connected yet. Connect a payment provider to
                    start accepting orders.
                  </p>
                  <button
                    className="btn btn-outline-primary mt-5 w-full rounded-full"
                    onClick={() => setIsOpen(false)}
                    type="button"
                  >
                    Continue shopping
                  </button>
                </div>
              </>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center text-center">
                <HiOutlineShoppingBag
                  aria-hidden="true"
                  className="text-4xl text-text-light"
                />
                <p className="mt-4 text-lg font-semibold text-text-dark">
                  Your bag is waiting
                </p>
                <p className="mt-2 text-sm text-text-light">
                  Find a few everyday favorites to get started.
                </p>
                <button
                  className="btn btn-primary mt-6 rounded-full"
                  onClick={() => setIsOpen(false)}
                  type="button"
                >
                  Keep shopping
                </button>
              </div>
            )}
          </aside>
        </div>
      )}
    </header>
  );
};

export default Header;
