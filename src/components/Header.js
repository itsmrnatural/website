import Link from "next/link";
import { useRouter } from "next/router";
import { useState, useEffect, useRef } from "react";
import {
  DiscordLogo,
  GithubLogo,
  House,
  LinkedinLogo,
  TreeStructure,
  User,
  Chalkboard,
} from "@phosphor-icons/react";
import { site } from "../config/site";
import ThemeToggle from "./ThemeToggle";
import Icon from "./ui/Icon";
import LastFm from "./ui/icons/LastFm";

/**
 * Header social links. Order is the visual order; hrefs and labels come from site config.
 */
const headerSocialIds = ["linkedin", "github", "discord", "lastfm"];
const socialIcons = {
  linkedin: LinkedinLogo,
  github: GithubLogo,
  discord: DiscordLogo,
  lastfm: LastFm,
};
const socialLinks = headerSocialIds
  .map((id) => site.socials.find((social) => social.id === id))
  .filter(Boolean)
  .map((social) => ({ ...social, icon: socialIcons[social.id] }));

/**
 * Navigation items: labels and routes come from site config, icons are local.
 */
const navIcons = {
  "/": House,
  "/projects": TreeStructure,
  "/aboutme": User,
  "/blog": Chalkboard,
};
const navItems = site.nav.map((item) => ({ ...item, icon: navIcons[item.href] }));

/**
 * Header component with navigation and social links
 * @returns {JSX.Element} The header with navigation menu
 */
const Header = () => {
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const frameRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      if (frameRef.current) {
        return;
      }

      frameRef.current = window.requestAnimationFrame(() => {
        frameRef.current = null;

        const scrollY = window.scrollY;
        const nextScrolled = scrollY > 10;
        const nextCollapsed = scrollY > 25;

        setScrolled((current) => (current === nextScrolled ? current : nextScrolled));
        setCollapsed((current) => (current === nextCollapsed ? current : nextCollapsed));
      });
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (frameRef.current) {
        window.cancelAnimationFrame(frameRef.current);
      }
    };
  }, []);

  /**
   * Checks if the given href matches the current route
   * @param {string} href - The route to check
   * @returns {boolean} True if the route is active
   */
  const isActive = (href) => router.asPath === href;

  return (
    <header
      className={`sticky top-0 z-50 w-full backdrop-blur-xl transition-all duration-500 ${
        scrolled
          ? "bg-gradient-to-b from-coffee-50/98 via-coffee-50/95 to-coffee-50/90 dark:from-black/98 dark:via-black/95 dark:to-black/90 shadow-lg shadow-coffee-300/20 dark:shadow-black/40 py-2"
          : "bg-gradient-to-b from-coffee-50/80 via-coffee-50/70 to-coffee-50/60 dark:from-black/80 dark:via-black/70 dark:to-black/60 shadow-md shadow-coffee-300/10 dark:shadow-black/20 py-4"
      }`}
    >
      <div
        className={`max-w-screen-lg px-5 w-full md:w-10/12 lg:w-8/12 mx-auto transition-all duration-500 ${
          collapsed ? "scale-[0.95]" : scrolled ? "scale-[0.98]" : "scale-100"
        }`}
      >
        {/* Name and Theme Toggle Row - Hidden when collapsed */}
        <div
          className={`flex w-full items-center justify-between overflow-hidden transition-all duration-500 ${
            collapsed ? "max-h-0 opacity-0 mb-0" : "max-h-20 opacity-100 mb-4"
          }`}
        >
          <Link
            href="/"
            className="font-bold font-heading text-xl tracking-tight text-coffee-900 dark:text-white hover:text-coffee-700 dark:hover:text-neutral-300 transition-colors"
          >
            Natural
          </Link>

          <ThemeToggle />
        </div>

        {/* Navigation and Social Links Row */}
        <div
          className={`flex flex-col md:flex-row w-full items-center md:justify-between transition-all duration-500 ${
            collapsed ? "gap-2" : "gap-3"
          }`}
        >
          {/* Desktop Navigation Links - Compact when collapsed */}
          <nav
            className={`hidden md:flex items-center transition-all duration-500 ${
              collapsed ? "space-x-1" : "space-x-1"
            }`}
          >
            {navItems.map(({ label, href, icon }) => (
              <Link
                key={label}
                href={href}
                aria-current={isActive(href) ? "page" : undefined}
                className={`flex items-center justify-center transition-all duration-500 text-sm rounded-lg border ${
                  collapsed ? "w-11 h-11 p-0" : "px-3 py-2"
                } ${
                  isActive(href)
                    ? "bg-coffee-300 dark:bg-neutral-800/50 text-coffee-900 dark:text-white font-medium shadow-sm border-coffee-400 dark:border-neutral-700"
                    : "text-coffee-700 dark:text-neutral-400 hover:text-coffee-900 dark:hover:text-white hover:bg-coffee-200 dark:hover:bg-neutral-800/40 border-coffee-200 dark:border-neutral-800/50 hover:border-coffee-300 dark:hover:border-neutral-700"
                }`}
              >
                <Icon
                  as={icon}
                  size={collapsed ? 18 : 16}
                  weight={isActive(href) ? "fill" : "light"}
                  className={collapsed ? "" : "mr-2"}
                />
                <span
                  className={`overflow-hidden transition-all duration-500 ${
                    collapsed ? "max-w-0 opacity-0" : "max-w-[100px] opacity-100"
                  }`}
                >
                  {label}
                </span>
              </Link>
            ))}
          </nav>

          {/* Social Links - Compact when collapsed, hidden on mobile when collapsed */}
          <div
            className={`items-center transition-all duration-500 ${
              collapsed ? "hidden md:flex space-x-1" : "flex space-x-1"
            }`}
          >
            {socialLinks.map(({ href, icon, label }) => (
              <a
                key={href}
                href={href}
                aria-label={label}
                title={label}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex items-center justify-center hover:bg-coffee-200 dark:hover:bg-neutral-800/30 rounded-xl transition-all duration-500 ${
                  collapsed ? "w-11 h-11 p-0" : "p-2.5"
                }`}
              >
                <Icon
                  as={icon}
                  size={collapsed ? 18 : 20}
                  className="text-coffee-600 dark:text-neutral-400 hover:text-coffee-800 dark:hover:text-white transition-all duration-500"
                />
              </a>
            ))}
          </div>
        </div>

        {/* Mobile Navigation - Shown when collapsed, hidden when expanded */}
        <div
          className={`md:hidden w-full overflow-hidden transition-all duration-500 ${
            collapsed ? "max-h-[60px] opacity-100 mt-2" : "max-h-0 opacity-0 mt-0"
          }`}
        >
          <div className="flex items-center justify-center gap-2">
            {navItems.map(({ label, href, icon }) => (
              <Link
                key={label}
                href={href}
                aria-label={label}
                aria-current={isActive(href) ? "page" : undefined}
                className={`flex items-center justify-center w-12 h-12 text-sm rounded-lg transition-all duration-200 border ${
                  isActive(href)
                    ? "bg-coffee-300 dark:bg-neutral-800/50 text-coffee-900 dark:text-white font-medium shadow-sm border-coffee-400 dark:border-neutral-700"
                    : "text-coffee-700 dark:text-neutral-400 hover:text-coffee-900 dark:hover:text-white hover:bg-coffee-200 dark:hover:bg-neutral-800/40 border-coffee-200 dark:border-neutral-800/50 hover:border-coffee-300 dark:hover:border-neutral-700"
                }`}
              >
                <Icon as={icon} size={16} weight={isActive(href) ? "fill" : "light"} />
              </Link>
            ))}
          </div>
        </div>

        {/* Mobile Navigation Grid - Shown when NOT collapsed */}
        <div
          className={`md:hidden grid grid-cols-2 gap-2 w-full overflow-hidden transition-all duration-500 ${
            collapsed ? "max-h-0 opacity-0 mt-0" : "max-h-[200px] opacity-100 mt-3"
          }`}
        >
          {navItems.map(({ label, href, icon }) => (
            <Link
              key={label}
              href={href}
              aria-label={label}
              aria-current={isActive(href) ? "page" : undefined}
              className={`flex items-center justify-start px-4 py-3 text-sm rounded-lg transition-all duration-200 border ${
                isActive(href)
                  ? "bg-coffee-300 dark:bg-neutral-800/50 text-coffee-900 dark:text-white font-medium shadow-sm border-coffee-400 dark:border-neutral-700"
                  : "text-coffee-700 dark:text-neutral-400 hover:text-coffee-900 dark:hover:text-white hover:bg-coffee-200 dark:hover:bg-neutral-800/40 border-coffee-200 dark:border-neutral-800/50 hover:border-coffee-300 dark:hover:border-neutral-700"
              }`}
            >
              <Icon as={icon} size={18} weight={isActive(href) ? "fill" : "light"} className="mr-3" />
              {label}
            </Link>
          ))}
        </div>
      </div>
    </header>
  );
};

export default Header;
