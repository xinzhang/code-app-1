import React from 'react';

export interface UserCardProps {
  /**
   * URL or path to the user's avatar image
   */
  avatarUrl: string;

  /**
   * Full name of the user
   */
  fullName: string;

  /**
   * Email address of the user
   */
  email: string;

  /**
   * Alt text for the avatar image for accessibility
   * @default `${fullName}'s avatar`
   */
  avatarAlt?: string;

  /**
   * Optional CSS class name for additional styling
   */
  className?: string;

  /**
   * Optional click handler for the card
   */
  onClick?: () => void;
}

/**
 * UserCard Component
 *
 * A user profile card component displaying a user's avatar, name, and email.
 * Features hover elevation effect and full accessibility support.
 *
 * @example
 * ```tsx
 * <UserCard
 *   avatarUrl="/avatars/john-doe.png"
 *   fullName="John Doe"
 *   email="john.doe@example.com"
 * />
 * ```
 */
export const UserCard: React.FC<UserCardProps> = ({
  avatarUrl,
  fullName,
  email,
  avatarAlt,
  className = '',
  onClick,
}) => {
  const cardId = React.useId();
  const defaultAvatarAlt = `${fullName}'s avatar`;

  return (
    <article
      id={cardId}
      className={`
        bg-white dark:bg-gray-800
        rounded-lg p-6
        shadow-md
        hover:shadow-xl
        transition-shadow duration-300 ease-in-out
        flex flex-col items-center gap-4
        cursor-pointer
        ${className}
      `}
      onClick={onClick}
      onKeyDown={(e) => {
        if (onClick && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onClick();
        }
      }}
      role={onClick ? 'button' : 'article'}
      tabIndex={onClick ? 0 : undefined}
      aria-label={onClick ? `User profile for ${fullName}` : undefined}
    >
      {/* Avatar */}
      <div className="relative">
        <img
          src={avatarUrl}
          alt={avatarAlt || defaultAvatarAlt}
          className={`
            w-16 h-16
            rounded-full
            object-cover
            ring-2 ring-gray-200 dark:ring-gray-700
            hover:ring-blue-400
            transition-colors duration-200
          `}
          loading="lazy"
        />
      </div>

      {/* User Information */}
      <div className="text-center">
        <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-1">
          {fullName}
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {email}
        </p>
      </div>
    </article>
  );
};

export default UserCard;
