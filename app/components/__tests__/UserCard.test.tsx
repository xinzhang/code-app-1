import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { UserCard } from '../UserCard';

describe('UserCard', () => {
  const defaultProps = {
    avatarUrl: '/avatars/test-user.png',
    fullName: 'Jane Doe',
    email: 'jane.doe@example.com',
  };

  describe('Rendering', () => {
    it('should render the avatar image with correct src', () => {
      render(<UserCard {...defaultProps} />);

      const avatar = screen.getByAltText(/Jane Doe's avatar/i);
      expect(avatar).toBeInTheDocument();
      expect(avatar).toHaveAttribute('src', '/avatars/test-user.png');
    });

    it('should render the full name as a heading', () => {
      render(<UserCard {...defaultProps} />);

      const fullName = screen.getByRole('heading', { name: 'Jane Doe' });
      expect(fullName).toBeInTheDocument();
      expect(fullName).toHaveClass('text-xl', 'font-bold');
    });

    it('should render the email address', () => {
      render(<UserCard {...defaultProps} />);

      const email = screen.getByText('jane.doe@example.com');
      expect(email).toBeInTheDocument();
    });

    it('should use custom avatar alt text when provided', () => {
      render(
        <UserCard
          {...defaultProps}
          avatarAlt="Profile picture of Jane"
        />
      );

      const avatar = screen.getByAltText('Profile picture of Jane');
      expect(avatar).toBeInTheDocument();
    });

    it('should apply custom className', () => {
      const { container } = render(
        <UserCard {...defaultProps} className="custom-class" />
      );

      const card = container.querySelector('article');
      expect(card).toHaveClass('custom-class');
    });
  });

  describe('Accessibility', () => {
    it('should have proper ARIA labels when onClick is provided', () => {
      render(<UserCard {...defaultProps} onClick={() => {}} />);

      const card = screen.getByRole('button');
      expect(card).toHaveAttribute('aria-label', 'User profile for Jane Doe');
    });

    it('should not have button role when onClick is not provided', () => {
      render(<UserCard {...defaultProps} />);

      const card = screen.getByRole('article');
      expect(card).toBeInTheDocument();
      expect(card).not.toHaveAttribute('tabIndex');
    });

    it('should be keyboard accessible when clickable', async () => {
      const handleClick = vi.fn();
      const user = userEvent.setup();

      render(<UserCard {...defaultProps} onClick={handleClick} />);

      const card = screen.getByRole('button');

      // Test Enter key
      await user.keyboard('[Tab]');
      expect(card).toHaveFocus();

      await user.keyboard('[Enter]');
      expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it('should trigger onClick on Space key', async () => {
      const handleClick = vi.fn();
      const user = userEvent.setup();

      render(<UserCard {...defaultProps} onClick={handleClick} />);

      const card = screen.getByRole('button');

      await user.keyboard('[Tab]');
      await user.keyboard('[Space]');

      expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it('should have proper alt text for avatar by default', () => {
      render(<UserCard {...defaultProps} />);

      const avatar = screen.getByAltText(/avatar/i);
      expect(avatar).toBeInTheDocument();
    });
  });

  describe('Styling', () => {
    it('should have circular avatar with 64px size', () => {
      const { container } = render(<UserCard {...defaultProps} />);

      const avatar = container.querySelector('img');
      expect(avatar).toHaveClass('w-16', 'h-16', 'rounded-full');
    });

    it('should have shadow and hover effects', () => {
      const { container } = render(<UserCard {...defaultProps} />);

      const card = container.querySelector('article');
      expect(card).toHaveClass('shadow-md', 'hover:shadow-xl');
      expect(card).toHaveClass('transition-shadow');
    });

    it('should be centered with flex layout', () => {
      const { container } = render(<UserCard {...defaultProps} />);

      const card = container.querySelector('article');
      expect(card).toHaveClass('flex', 'flex-col', 'items-center');
    });
  });

  describe('Interactions', () => {
    it('should call onClick handler when clicked', async () => {
      const handleClick = vi.fn();
      const user = userEvent.setup();

      render(<UserCard {...defaultProps} onClick={handleClick} />);

      const card = screen.getByRole('button');
      await user.click(card);

      expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it('should not call onClick when not provided', async () => {
      const user = userEvent.setup();
      const { container } = render(<UserCard {...defaultProps} />);

      const card = container.querySelector('article');

      // Should not throw error
      await user.click(card as HTMLElement);
    });
  });

  describe('Responsive Design', () => {
    it('should have responsive padding classes', () => {
      const { container } = render(<UserCard {...defaultProps} />);

      const card = container.querySelector('article');
      expect(card).toHaveClass('p-6');
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty avatarUrl gracefully', () => {
      render(<UserCard {...defaultProps} avatarUrl="" />);

      const avatar = screen.getByAltText(/Jane Doe's avatar/i);
      expect(avatar).toHaveAttribute('src', '');
    });

    it('should handle very long names', () => {
      const longName = 'Jane Marie Elizabeth Doe-Smith Williams Johnson III';

      render(<UserCard {...defaultProps} fullName={longName} />);

      const fullName = screen.getByRole('heading', { name: longName });
      expect(fullName).toBeInTheDocument();
    });

    it('should handle special characters in email', () => {
      const specialEmail = 'jane.o.doe+test@example.co.uk';

      render(<UserCard {...defaultProps} email={specialEmail} />);

      const email = screen.getByText(specialEmail);
      expect(email).toBeInTheDocument();
    });
  });

  describe('Component Structure', () => {
    it('should render with semantic article element', () => {
      const { container } = render(<UserCard {...defaultProps} />);

      const article = container.querySelector('article');
      expect(article).toBeInTheDocument();
    });

    it('should have unique ID for each instance', () => {
      const { container: container1 } = render(<UserCard {...defaultProps} />);
      const { container: container2 } = render(<UserCard {...defaultProps} />);

      const article1 = container1.querySelector('article');
      const article2 = container2.querySelector('article');

      expect(article1?.id).toBeTruthy();
      expect(article2?.id).toBeTruthy();
      expect(article1?.id).not.toBe(article2?.id);
    });
  });
});
