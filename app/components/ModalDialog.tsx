'use client';

import React, { useEffect, useRef, useCallback } from 'react';

/**
 * ModalDialog component props
 */
export interface ModalDialogProps {
  /** Determines whether the modal is visible */
  isOpen: boolean;
  /** Callback function to close the modal */
  onClose: () => void;
  /** Title of the modal dialog */
  title: string;
  /** Content to be displayed in the modal body */
  children: React.ReactNode;
  /** Optional: ARIA label for the modal dialog (defaults to title) */
  ariaLabel?: string;
  /** Optional: Whether to show close button in header (default: true) */
  showCloseButton?: boolean;
  /** Optional: Additional CSS classes for the modal container */
  className?: string;
  /** Optional: Maximum width of the modal (default: 'md') */
  maxWidth?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'full';
}

/**
 * ModalDialog - An accessible modal dialog component
 *
 * Features:
 * - Backdrop overlay with blur effect
 * - Modal container with fade-in/scale animations
 * - Close on backdrop click
 * - Close on ESC key press
 * - Focus trap (Tab cycles within modal)
 * - Full ARIA attributes support
 * - TypeScript type safety
 * - Tailwind CSS styling
 *
 * @example
 * ```tsx
 * <ModalDialog
 *   isOpen={isModalOpen}
 *   onClose={() => setIsModalOpen(false)}
 *   title="Example Modal"
 *   maxWidth="lg"
 * >
 *   <p>This is the modal content.</p>
 * </ModalDialog>
 * ```
 */
export const ModalDialog: React.FC<ModalDialogProps> = ({
  isOpen,
  onClose,
  title,
  children,
  ariaLabel,
  showCloseButton = true,
  className = '',
  maxWidth = 'md',
}) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const previousActiveElement = useRef<HTMLElement | null>(null);

  /**
   * Handle escape key press to close modal
   */
  const handleEscape = useCallback(
    (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isOpen) {
        onClose();
      }
    },
    [isOpen, onClose]
  );

  /**
   * Handle backdrop click to close modal
   */
  const handleBackdropClick = useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      if (event.target === event.currentTarget && isOpen) {
        onClose();
      }
    },
    [isOpen, onClose]
  );

  /**
   * Focus trap implementation
   * Cycles focus within the modal when Tab key is pressed
   */
  const handleTabKey = useCallback((event: KeyboardEvent) => {
    if (!modalRef.current) return;

    const focusableElements = modalRef.current.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );

    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    if (event.key === 'Tab') {
      if (event.shiftKey) {
        if (document.activeElement === firstElement) {
          lastElement?.focus();
          event.preventDefault();
        }
      } else {
        if (document.activeElement === lastElement) {
          firstElement?.focus();
          event.preventDefault();
        }
      }
    }
  }, []);

  /**
   * Set up event listeners and focus management
   */
  useEffect(() => {
    if (isOpen) {
      // Store the previously focused element
      previousActiveElement.current = document.activeElement as HTMLElement;

      // Add event listeners
      document.addEventListener('keydown', handleEscape);
      document.addEventListener('keydown', handleTabKey);

      // Prevent body scroll when modal is open
      document.body.style.overflow = 'hidden';

      // Focus the first focusable element in the modal after a short delay
      const focusTimer = setTimeout(() => {
        const firstFocusable = modalRef.current?.querySelector<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        firstFocusable?.focus();
      }, 100);

      return () => {
        clearTimeout(focusTimer);
        document.removeEventListener('keydown', handleEscape);
        document.removeEventListener('keydown', handleTabKey);
        document.body.style.overflow = '';

        // Restore focus to the previously focused element
        previousActiveElement.current?.focus();
      };
    }
  }, [isOpen, handleEscape, handleTabKey]);

  // Map maxWidth prop to Tailwind classes
  const maxWidthClasses = {
    xs: 'max-w-xs',
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    full: 'max-w-full mx-4',
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      role="presentation"
      onClick={handleBackdropClick}
    >
      {/* Backdrop overlay with blur effect */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200"
        aria-hidden="true"
      />

      {/* Modal container */}
      <div
        ref={modalRef}
        className={`relative bg-white dark:bg-gray-900 rounded-lg shadow-xl w-full ${maxWidthClasses[maxWidth]} ${className} animate-in zoom-in-95 fade-in duration-200`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        aria-label={ariaLabel || title}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2
            id="modal-title"
            className="text-xl font-semibold text-gray-900 dark:text-gray-100"
          >
            {title}
          </h2>
          {showCloseButton && (
            <button
              type="button"
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors p-1 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              onClick={onClose}
              aria-label="Close modal"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>

        {/* Modal Body */}
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
};

export default ModalDialog;
