'use client';

import React, { useState, useEffect, useRef, KeyboardEvent, MouseEvent, useCallback } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

/* --------------------------------------------------------------------------
 * Type Definitions
 * -------------------------------------------------------------------------- */

/** Navigation item structure supporting nested dropdowns */
export interface NavItem {
  /** Display label for the navigation item */
  label: string;
  /** URL path for the navigation item */
  href: string;
  /** Optional icon component to render before the label */
  icon?: React.ComponentType<{ className?: string }>;
  /** Nested navigation items for dropdown menus */
  children?: NavItem[];
  /** ARIA label for accessibility */
  ariaLabel?: string;
}

/** Props for the NavigationBar component */
export interface NavigationBarProps {
  /** Array of navigation items to display */
  items: NavItem[];
  /** Brand/logo text or element to display */
  brand?: string | React.ReactNode;
  /** Brand URL (defaults to '/') */
  brandHref?: string;
  /** Optional CSS class name for additional styling */
  className?: string;
  /** Background color classes */
  backgroundColor?: string;
  /** Text color classes */
  textColor?: string;
  /** Active link highlight color */
  activeColor?: string;
}

/* --------------------------------------------------------------------------
 * Internal Components
 * -------------------------------------------------------------------------- */

interface NavItemComponentProps {
  item: NavItem;
  pathname: string;
  activeColor: string;
  textColor: string;
  onKeyDown: (e: KeyboardEvent<HTMLAnchorElement | HTMLButtonElement>, item: NavItem) => void;
  onFocus: (item: NavItem) => void;
  onCloseDropdown: () => void;
  depth?: number;
}

/**
 * Individual navigation item component with dropdown support
 */
const NavItemComponent: React.FC<NavItemComponentProps> = ({
  item,
  pathname,
  activeColor,
  textColor,
  onKeyDown,
  onFocus,
  onCloseDropdown,
  depth = 0,
}) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLUListElement>(null);
  const itemRef = useRef<HTMLLIElement>(null);
  const hasChildren = item.children && item.children.length > 0;
  const isActive = pathname === item.href;
  const Icon = item.icon;

  // Close dropdown when clicking outside
  useEffect(() => {
    if (!isDropdownOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside as unknown as EventListener);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside as unknown as EventListener);
    };
  }, [isDropdownOpen]);

  // Handle keyboard navigation for dropdown
  const handleKeyDown = (e: KeyboardEvent<HTMLAnchorElement | HTMLButtonElement>) => {
    if (hasChildren) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setIsDropdownOpen(prev => !prev);
      } else if (e.key === 'Escape' && isDropdownOpen) {
        e.preventDefault();
        setIsDropdownOpen(false);
      }
    }
    onKeyDown(e, item);
  };

  const baseClasses = `
    relative flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-200
    focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
    ${isActive ? activeColor : `${textColor} hover:bg-gray-100 dark:hover:bg-gray-800`}
  `;

  return (
    <li ref={itemRef} className="relative" role="none">
      {hasChildren ? (
        <>
          <button
            type="button"
            className={baseClasses}
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            onKeyDown={handleKeyDown}
            onFocus={() => onFocus(item)}
            aria-expanded={isDropdownOpen}
            aria-haspopup="true"
            aria-label={item.ariaLabel || item.label}
            role="menuitem"
          >
            {Icon && <Icon className="w-5 h-5" aria-hidden="true" />}
            <span>{item.label}</span>
            <svg
              className={`w-4 h-4 transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          {isDropdownOpen && (
            <ul
              ref={dropdownRef}
              className={`
                absolute left-0 mt-2 w-56 rounded-lg shadow-lg bg-white dark:bg-gray-900
                border border-gray-200 dark:border-gray-700 py-2 z-50
                transform transition-all duration-200 origin-top-left
                ${isDropdownOpen ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}
              `}
              role="menu"
              aria-orientation="vertical"
              aria-label={`${item.label} submenu`}
            >
              {item.children!.map((child, index) => (
                <li key={child.href || index} role="none">
                  <Link
                    href={child.href}
                    className={`
                      flex items-center gap-2 px-4 py-2 transition-colors duration-150
                      focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-inset
                      ${pathname === child.href ? activeColor : `${textColor} hover:bg-gray-100 dark:hover:bg-gray-800`}
                    `}
                    role="menuitem"
                    tabIndex={-1}
                    aria-label={child.ariaLabel || child.label}
                    onClick={onCloseDropdown}
                  >
                    {child.icon && <child.icon className="w-4 h-4" aria-hidden="true" />}
                    <span>{child.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </>
      ) : (
        <Link
          href={item.href}
          className={baseClasses}
          onKeyDown={handleKeyDown}
          onFocus={() => onFocus(item)}
          aria-label={item.ariaLabel || item.label}
          aria-current={isActive ? 'page' : undefined}
          role="menuitem"
        >
          {Icon && <Icon className="w-5 h-5" aria-hidden="true" />}
          <span>{item.label}</span>
        </Link>
      )}
    </li>
  );
};

interface MobileNavItemProps {
  item: NavItem;
  pathname: string;
  activeColor: string;
  textColor: string;
  onItemClick: () => void;
  depth?: number;
}

/**
 * Mobile navigation item with collapsible nested items
 */
const MobileNavItem: React.FC<MobileNavItemProps> = ({
  item,
  pathname,
  activeColor,
  textColor,
  onItemClick,
  depth = 0,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const hasChildren = item.children && item.children.length > 0;
  const isActive = pathname === item.href;
  const Icon = item.icon;

  const baseClasses = `
    flex items-center justify-between gap-2 px-4 py-3 transition-all duration-200
    ${isActive ? activeColor : textColor}
  `;

  const paddingLeft = depth === 0 ? 'pl-4' : `pl-${4 + depth * 4}`;

  return (
    <li className="border-b border-gray-200 dark:border-gray-700 last:border-b-0">
      {hasChildren ? (
        <>
          <button
            type="button"
            className={`${baseClasses} ${paddingLeft} w-full text-left`}
            onClick={() => setIsExpanded(!isExpanded)}
            aria-expanded={isExpanded}
            aria-controls={`mobile-submenu-${item.label.replace(/\s+/g, '-')}`}
          >
            <span className="flex items-center gap-2">
              {Icon && <Icon className="w-5 h-5" aria-hidden="true" />}
              {item.label}
            </span>
            <svg
              className={`w-4 h-4 transition-transform duration-200 flex-shrink-0 ${isExpanded ? 'rotate-180' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          {isExpanded && (
            <ul
              id={`mobile-submenu-${item.label.replace(/\s+/g, '-')}`}
              className="bg-gray-50 dark:bg-gray-800/50"
            >
              {item.children!.map((child, index) => (
                <MobileNavItem
                  key={child.href || index}
                  item={child}
                  pathname={pathname}
                  activeColor={activeColor}
                  textColor={textColor}
                  onItemClick={onItemClick}
                  depth={depth + 1}
                />
              ))}
            </ul>
          )}
        </>
      ) : (
        <Link
          href={item.href}
          className={`${baseClasses} ${paddingLeft} w-full`}
          onClick={onItemClick}
          aria-current={isActive ? 'page' : undefined}
        >
          <span className="flex items-center gap-2">
            {Icon && <Icon className="w-5 h-5" aria-hidden="true" />}
            {item.label}
          </span>
        </Link>
      )}
    </li>
  );
};

/* --------------------------------------------------------------------------
 * Main NavigationBar Component
 * -------------------------------------------------------------------------- */

/**
 * A responsive navigation bar component with desktop horizontal menu,
 * mobile hamburger menu, dropdown support, and full accessibility features.
 *
 * @example
 * ```tsx
 * const items: NavItem[] = [
 *   { label: 'Home', href: '/' },
 *   { label: 'About', href: '/about', children: [...] },
 * ];
 * <NavigationBar items={items} brand="MyApp" />
 * ```
 */
export const NavigationBar: React.FC<NavigationBarProps> = ({
  items,
  brand = 'Logo',
  brandHref = '/',
  className = '',
  backgroundColor = 'bg-white dark:bg-gray-900',
  textColor = 'text-gray-700 dark:text-gray-300',
  activeColor = 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300 font-medium',
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState<number>(-1);
  const pathname = usePathname();
  const navRef = useRef<HTMLElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const hamburgerButtonRef = useRef<HTMLButtonElement>(null);

  // Close mobile menu on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  // Prevent body scroll when mobile menu is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileMenuOpen]);

  // Handle keyboard navigation
  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLAnchorElement | HTMLButtonElement>, item: NavItem) => {
      if (e.key === 'Escape') {
        setIsMobileMenuOpen(false);
        hamburgerButtonRef.current?.focus();
        return;
      }

      if (isMobileMenuOpen) return;

      const flatItems = items.flatMap(i => [i, ...(i.children || [])]);
      const currentIndex = flatItems.findIndex(i => i.href === item.href);

      switch (e.key) {
        case 'ArrowDown':
        case 'ArrowRight':
          e.preventDefault();
          const nextIndex = (currentIndex + 1) % flatItems.length;
          setFocusedIndex(nextIndex);
          break;
        case 'ArrowUp':
        case 'ArrowLeft':
          e.preventDefault();
          const prevIndex = (currentIndex - 1 + flatItems.length) % flatItems.length;
          setFocusedIndex(prevIndex);
          break;
        case 'Home':
          e.preventDefault();
          setFocusedIndex(0);
          break;
        case 'End':
          e.preventDefault();
          setFocusedIndex(flatItems.length - 1);
          break;
      }
    },
    [items, focusedIndex, isMobileMenuOpen]
  );

  const handleFocus = useCallback((item: NavItem) => {
    const flatItems = items.flatMap(i => [i, ...(i.children || [])]);
    const index = flatItems.findIndex(i => i.href === item.href);
    setFocusedIndex(index);
  }, [items]);

  const toggleMobileMenu = useCallback(() => {
    setIsMobileMenuOpen(prev => !prev);
  }, []);

  const closeMobileMenu = useCallback(() => {
    setIsMobileMenuOpen(false);
  }, []);

  return (
    <header className={`sticky top-0 z-40 w-full ${backgroundColor} shadow-sm ${className}`}>
      <nav
        ref={navRef}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
        aria-label="Main navigation"
      >
        <div className="flex items-center justify-between h-16">
          {/* Brand/Logo */}
          <Link
            href={brandHref}
            className="text-xl font-bold text-gray-900 dark:text-white hover:opacity-80 transition-opacity"
            aria-label={`${typeof brand === 'string' ? brand : 'Brand'} home`}
          >
            {brand}
          </Link>

          {/* Desktop Navigation */}
          <ul className="hidden md:flex items-center gap-2" role="menubar">
            {items.map((item, index) => (
              <NavItemComponent
                key={item.href}
                item={item}
                pathname={pathname}
                activeColor={activeColor}
                textColor={textColor}
                onKeyDown={handleKeyDown}
                onFocus={handleFocus}
                onCloseDropdown={() => {}}
              />
            ))}
          </ul>

          {/* Mobile Hamburger Button */}
          <button
            ref={hamburgerButtonRef}
            type="button"
            className="md:hidden p-2 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
            onClick={toggleMobileMenu}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-menu"
            aria-label="Toggle navigation menu"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              {isMobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile Navigation Menu */}
        {isMobileMenuOpen && (
          <div
            ref={mobileMenuRef}
            id="mobile-menu"
            className="md:hidden border-t border-gray-200 dark:border-gray-700"
          >
            <ul className="py-2">
              {items.map((item, index) => (
                <MobileNavItem
                  key={item.href}
                  item={item}
                  pathname={pathname}
                  activeColor={activeColor}
                  textColor={textColor}
                  onItemClick={closeMobileMenu}
                />
              ))}
            </ul>
          </div>
        )}
      </nav>
    </header>
  );
};

export default NavigationBar;
