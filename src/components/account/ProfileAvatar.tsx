import React, { useEffect, useState } from 'react';
import { getProfileInitials, isValidProfileAvatarUrl } from '../../platform/media/profile_avatars';

export type ProfileAvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export interface ProfileAvatarProps {
  avatarUrl?: string | null;
  displayName?: string | null;
  email?: string | null;
  size?: ProfileAvatarSize;
  className?: string;
  alt?: string;
}

const SIZE_CLASSES: Record<ProfileAvatarSize, string> = {
  xs: 'w-6 h-6 text-[10px]',
  sm: 'w-8 h-8 text-xs',
  md: 'w-11 h-11 text-sm',
  lg: 'w-14 h-14 text-base',
  xl: 'w-20 h-20 text-xl',
};

export const ProfileAvatar: React.FC<ProfileAvatarProps> = ({
  avatarUrl,
  displayName,
  email,
  size = 'md',
  className = '',
  alt,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [avatarUrl]);

  const safeUrl =
    avatarUrl && isValidProfileAvatarUrl(avatarUrl) && !imgFailed ? avatarUrl : null;
  const initials = getProfileInitials(displayName, email);
  const resolvedAlt = alt ?? (displayName?.trim() || email || 'تصویر پروفایل');

  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full select-none ring-1 ring-[#173B59]/18 dark:ring-white/20 bg-gradient-to-br from-[#173B59] via-[#1E4F78] to-[#0F273B] text-white font-bold ${SIZE_CLASSES[size]} ${className}`}
    >
      {safeUrl ? (
        <img
          src={safeUrl}
          alt={resolvedAlt}
          referrerPolicy="no-referrer"
          decoding="async"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <span aria-hidden="true" className="leading-none tracking-tight">
          {initials}
        </span>
      )}
    </span>
  );
};
