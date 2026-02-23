/**
 * ModalDialog Component Tests
 *
 * Test suite for ModalDialog component covering:
 * - Rendering behavior
 * - Accessibility (ARIA attributes, focus trap, keyboard interactions)
 * - User interactions (backdrop click, close button, ESC key)
 * - Props handling
 * - Edge cases
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import userEvent from '@testing-library/user-event';
import { ModalDialog } from '../ModalDialog';

describe('ModalDialog Component', () => {
  const mockOnClose = vi.fn();
  const defaultProps = {
    isOpen: true,
    onClose: mockOnClose,
    title: 'Test Modal',
    children: <p>Modal content</p>,
  };

  beforeEach(() => {
    mockOnClose.mockClear();
    // Mock window.getComputedStyle for animations
    vi.stubGlobal('getComputedStyle', () => ({
      getPropertyValue: () => '',
    }));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  describe('Rendering', () => {
    it('should not render when isOpen is false', () => {
      const { container } = render(
        <ModalDialog {...defaultProps} isOpen={false} />
      );
      expect(container.firstChild).toBe(null);
    });

    it('should render when isOpen is true', () => {
      render(<ModalDialog {...defaultProps} />);

      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(screen.getByText('Test Modal')).toBeInTheDocument();
      expect(screen.getByText('Modal content')).toBeInTheDocument();
    });

    it('should render custom children content', () => {
      render(
        <ModalDialog {...defaultProps}>
          <div>
            <h3>Custom Heading</h3>
            <p>Custom paragraph</p>
            <button>Custom Button</button>
          </div>
        </ModalDialog>
      );

      expect(screen.getByText('Custom Heading')).toBeInTheDocument();
      expect(screen.getByText('Custom paragraph')).toBeInTheDocument();
      expect(screen.getByText('Custom Button')).toBeInTheDocument();
    });

    it('should not render close button when showCloseButton is false', () => {
      render(<ModalDialog {...defaultProps} showCloseButton={false} />);

      const closeButton = screen.queryByLabelText('Close modal');
      expect(closeButton).not.toBeInTheDocument();
    });

    it('should render close button by default', () => {
      render(<ModalDialog {...defaultProps} />);

      const closeButton = screen.getByLabelText('Close modal');
      expect(closeButton).toBeInTheDocument();
    });

    it('should apply custom className', () => {
      const { container } = render(
        <ModalDialog {...defaultProps} className="custom-class" />
      );

      const modal = screen.getByRole('dialog');
      expect(modal).toHaveClass('custom-class');
    });

    it('should apply correct maxWidth classes', () => {
      const { rerender } = render(
        <ModalDialog {...defaultProps} maxWidth="xs" />
      );

      let modal = screen.getByRole('dialog');
      expect(modal).toHaveClass('max-w-xs');

      rerender(<ModalDialog {...defaultProps} maxWidth="lg" />);
      modal = screen.getByRole('dialog');
      expect(modal).toHaveClass('max-w-lg');

      rerender(<ModalDialog {...defaultProps} maxWidth="full" />);
      modal = screen.getByRole('dialog');
      expect(modal).toHaveClass('max-w-full');
    });
  });

  describe('Accessibility', () => {
    it('should have proper ARIA attributes', () => {
      render(<ModalDialog {...defaultProps} />);

      const modal = screen.getByRole('dialog');

      expect(modal).toHaveAttribute('role', 'dialog');
      expect(modal).toHaveAttribute('aria-modal', 'true');
      expect(modal).toHaveAttribute('aria-labelledby', 'modal-title');
      expect(modal).toHaveAttribute('aria-label', 'Test Modal');
    });

    it('should use custom ariaLabel when provided', () => {
      render(<ModalDialog {...defaultProps} ariaLabel="Custom ARIA Label" />);

      const modal = screen.getByRole('dialog');
      expect(modal).toHaveAttribute('aria-label', 'Custom ARIA Label');
    });

    it('should have proper heading association', () => {
      render(<ModalDialog {...defaultProps} />);

      const title = screen.getByText('Test Modal');
      expect(title).toHaveAttribute('id', 'modal-title');

      const modal = screen.getByRole('dialog');
      expect(modal).toHaveAttribute('aria-labelledby', 'modal-title');
    });

    it('should prevent body scroll when open', () => {
      render(<ModalDialog {...defaultProps} />);

      expect(document.body.style.overflow).toBe('hidden');
    });

    it('should restore body scroll when closed', () => {
      const { rerender } = render(<ModalDialog {...defaultProps} />);

      expect(document.body.style.overflow).toBe('hidden');

      rerender(<ModalDialog {...defaultProps} isOpen={false} />);

      expect(document.body.style.overflow).toBe('');
    });

    it('should render backdrop with proper attributes', () => {
      const { container } = render(<ModalDialog {...defaultProps} />);

      const backdrop = container.querySelector('.bg-black\\/50');
      expect(backdrop).toBeInTheDocument();
      expect(backdrop).toHaveAttribute('aria-hidden', 'true');
    });
  });

  describe('User Interactions', () => {
    it('should call onClose when close button is clicked', async () => {
      const user = userEvent.setup();
      render(<ModalDialog {...defaultProps} />);

      const closeButton = screen.getByLabelText('Close modal');
      await user.click(closeButton);

      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });

    it('should call onClose when backdrop is clicked', () => {
      render(<ModalDialog {...defaultProps} />);

      const backdrop = screen.getByRole('dialog').parentElement;
      expect(backdrop).not.toBe(null);

      if (backdrop) {
        fireEvent.click(backdrop);
        expect(mockOnClose).toHaveBeenCalledTimes(1);
      }
    });

    it('should not call onClose when modal content is clicked', () => {
      render(<ModalDialog {...defaultProps} />);

      const modal = screen.getByRole('dialog');
      fireEvent.click(modal);

      expect(mockOnClose).not.toHaveBeenCalled();
    });

    it('should call onClose when ESC key is pressed', () => {
      render(<ModalDialog {...defaultProps} />);

      fireEvent.keyDown(document, { key: 'Escape' });

      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });

    it('should not call onClose when other keys are pressed', () => {
      render(<ModalDialog {...defaultProps} />);

      fireEvent.keyDown(document, { key: 'Enter' });
      fireEvent.keyDown(document, { key: 'Space' });

      expect(mockOnClose).not.toHaveBeenCalled();
    });

    it('should not respond to ESC when modal is closed', () => {
      render(<ModalDialog {...defaultProps} isOpen={false} />);

      fireEvent.keyDown(document, { key: 'Escape' });

      expect(mockOnClose).not.toHaveBeenCalled();
    });
  });

  describe('Focus Management', () => {
    it('should focus first focusable element when opened', async () => {
      render(
        <ModalDialog
          {...defaultProps}
          isOpen={true}
          onClose={mockOnClose}
          title="Focus Test Modal"
        >
          <button>First Button</button>
          <button>Second Button</button>
        </ModalDialog>
      );

      await waitFor(() => {
        const closeButton = screen.getByLabelText('Close modal');
        expect(closeButton).toHaveFocus();
      });
    });

    it('should trap focus within modal', async () => {
      const user = userEvent.setup();
      render(
        <ModalDialog
          {...defaultProps}
          isOpen={true}
          onClose={mockOnClose}
          title="Focus Trap Modal"
        >
          <button data-testid="button-1">Button 1</button>
          <button data-testid="button-2">Button 2</button>
          <input type="text" data-testid="input-1" />
        </ModalDialog>
      );

      const closeButton = screen.getByLabelText('Close modal');

      // Tab to next element
      await user.tab();
      expect(closeButton).toHaveFocus();

      // Tab to button 1 (first child element)
      await user.tab();
      expect(screen.getByTestId('button-1')).toHaveFocus();

      // Tab to button 2 (second child element)
      await user.tab();
      expect(screen.getByTestId('button-2')).toHaveFocus();

      // Tab to input (third child element)
      await user.tab();
      expect(screen.getByTestId('input-1')).toHaveFocus();

      // Tab should cycle back to close button
      await user.tab();
      expect(closeButton).toHaveFocus();
    });

    it('should handle shift+tab for reverse focus navigation', async () => {
      const user = userEvent.setup();
      render(
        <ModalDialog
          {...defaultProps}
          isOpen={true}
          onClose={mockOnClose}
          title="Reverse Focus Modal"
        >
          <button data-testid="button-1">Button 1</button>
        </ModalDialog>
      );

      const closeButton = screen.getByLabelText('Close modal');
      const button1 = screen.getByTestId('button-1');

      // Focus on button 1
      button1.focus();
      expect(button1).toHaveFocus();

      // Shift+Tab should go back to close button
      await user.tab({ shift: true });
      expect(closeButton).toHaveFocus();
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty children gracefully', () => {
      render(<ModalDialog {...defaultProps}>{null}</ModalDialog>);

      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(screen.getByText('Test Modal')).toBeInTheDocument();
    });

    it('should handle multiple modals (stacking)', () => {
      const { rerender } = render(
        <>
          <ModalDialog {...defaultProps} title="Modal 1">
            <p>Content 1</p>
          </ModalDialog>
          <ModalDialog
            {...defaultProps}
            isOpen={true}
            onClose={mockOnClose}
            title="Modal 2"
          >
            <p>Content 2</p>
          </ModalDialog>
        </>
      );

      expect(screen.getByText('Modal 1')).toBeInTheDocument();
      expect(screen.getByText('Modal 2')).toBeInTheDocument();
    });

    it('should handle rapid open/close cycles', () => {
      const { rerender } = render(<ModalDialog {...defaultProps} />);

      expect(screen.getByRole('dialog')).toBeInTheDocument();

      rerender(<ModalDialog {...defaultProps} isOpen={false} />);
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

      rerender(<ModalDialog {...defaultProps} isOpen={true} />);
      expect(screen.getByRole('dialog')).toBeInTheDocument();

      rerender(<ModalDialog {...defaultProps} isOpen={false} />);
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('should handle very long titles', () => {
      const longTitle =
        'This is a very long modal title that might overflow the container and should be handled gracefully by the component styling';

      render(<ModalDialog {...defaultProps} title={longTitle} />);

      expect(screen.getByText(longTitle)).toBeInTheDocument();
    });

    it('should handle special characters in title and content', () => {
      const specialTitle = 'Modal with <special> & "characters"';

      render(
        <ModalDialog
          {...defaultProps}
          title={specialTitle}
        >
          <p>Content with &lt;special&gt; characters</p>
        </ModalDialog>
      );

      expect(
        screen.getByText('Modal with <special> & "characters"')
      ).toBeInTheDocument();
      expect(screen.getByText(/Content with/)).toBeInTheDocument();
    });

    it('should handle custom elements as children', () => {
      const CustomComponent = () => <div data-testid="custom">Custom</div>;

      render(
        <ModalDialog {...defaultProps}>
          <CustomComponent />
        </ModalDialog>
      );

      expect(screen.getByTestId('custom')).toBeInTheDocument();
    });

    it('should handle onClick handler in children without interference', async () => {
      const childClickHandler = vi.fn();
      const user = userEvent.setup();

      render(
        <ModalDialog {...defaultProps}>
          <button onClick={childClickHandler}>Click me</button>
        </ModalDialog>
      );

      const childButton = screen.getByText('Click me');
      await user.click(childButton);

      expect(childClickHandler).toHaveBeenCalledTimes(1);
      expect(mockOnClose).not.toHaveBeenCalled();
    });
  });

  describe('Performance and Cleanup', () => {
    it('should clean up event listeners on unmount', () => {
      const { unmount } = render(<ModalDialog {...defaultProps} />);

      const removeEventListenerSpy = vi.spyOn(document, 'removeEventListener');

      unmount();

      // Verify cleanup happened (multiple listeners were removed)
      expect(removeEventListenerSpy).toHaveBeenCalled();
      removeEventListenerSpy.mockRestore();
    });

    it('should handle multiple rapid keydown events', () => {
      render(<ModalDialog {...defaultProps} />);

      // Press ESC multiple times rapidly
      fireEvent.keyDown(document, { key: 'Escape' });
      fireEvent.keyDown(document, { key: 'Escape' });
      fireEvent.keyDown(document, { key: 'Escape' });

      expect(mockOnClose).toHaveBeenCalledTimes(3);
    });
  });

  describe('TypeScript Types', () => {
    it('should accept all valid maxWidth props', () => {
      const maxWidths: Array<'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'full'> = [
        'xs',
        'sm',
        'md',
        'lg',
        'xl',
        'full',
      ];

      maxWidths.forEach((maxWidth) => {
        const { container } = render(
          <ModalDialog {...defaultProps} maxWidth={maxWidth} />
        );
        expect(container.firstChild).toBeInTheDocument();
      });
    });

    it('should handle optional props correctly', () => {
      const minimalProps = {
        isOpen: true,
        onClose: mockOnClose,
        title: 'Minimal Modal',
        children: <p>Content</p>,
      };

      const { container } = render(<ModalDialog {...minimalProps} />);
      expect(container.firstChild).toBeInTheDocument();
    });
  });
});
