import React from 'react';

/**
 * Shared TallyPrime Lab Brand Mark (golden yellow rounded square with dark navy bar/T emblem).
 * Used identically on Login Screen and Dashboard Sidebar for cohesive product identity.
 */
export const TallyLabBrandMark: React.FC<{
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}> = ({ size = 'md', className = '' }) => {
  const boxSize =
    size === 'sm'
      ? 'w-6 h-6 rounded-[7px]'
      : size === 'lg'
        ? 'w-11 h-11 rounded-[12px]'
        : 'w-9 h-9 rounded-[10px]';
  const iconSize = size === 'sm' ? 'w-3.5 h-3.5' : size === 'lg' ? 'w-6 h-6' : 'w-5 h-5';

  return (
    <span
      className={`${boxSize} bg-gradient-to-br from-[#FFD65C] to-[#FFC83D] flex items-center justify-center shrink-0 shadow-[0_6px_16px_rgba(255,200,61,0.34)] ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className={iconSize}
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect x="4" y="14.5" width="3.2" height="5.5" rx="1.2" fill="#0B2342" />
        <rect x="9.4" y="10.5" width="3.2" height="9.5" rx="1.2" fill="#0B2342" />
        <path
          d="M14.6 5.5C14.6 4.94772 15.0477 4.5 15.6 4.5H19.4C19.9523 4.5 20.4 4.94772 20.4 5.5V6.7C20.4 7.25228 19.9523 7.7 19.4 7.7H18.8V18.8C18.8 19.4627 18.2627 20 17.6 20H16.8C16.1373 20 15.6 19.4627 15.6 18.8V7.7H15.6C15.0477 7.7 14.6 7.25228 14.6 6.7V5.5Z"
          fill="#0B2342"
        />
      </svg>
    </span>
  );
};

/**
 * Shared TallyPrime Lab wordmark for both light (Login) and dark (Sidebar) contexts.
 */
export const TallyLabWordmark: React.FC<{
  variant: 'light' | 'dark';
  subtitle?: string;
  size?: 'md' | 'lg';
}> = ({ variant, subtitle, size = 'md' }) => {
  const isLight = variant === 'light';
  return (
    <div className="flex items-center gap-3 min-w-0">
      <TallyLabBrandMark size={size === 'lg' ? 'lg' : 'md'} />
      <div className="min-w-0 text-left">
        <div
          className={`font-display font-extrabold tracking-[-0.02em] leading-none whitespace-nowrap ${
            size === 'lg' ? 'text-[26px] sm:text-[28px]' : 'text-[17px]'
          } ${isLight ? 'text-[#0B2342]' : 'text-white'}`}
        >
          Disha{' '}
          <span className={isLight ? 'text-[#0969E8]' : 'text-[#FFC83D]'}>Computer</span>
        </div>
        {subtitle && (
          <p
            className={`leading-snug truncate ${
              size === 'lg'
                ? 'text-[12.5px] font-semibold text-[#526B8A] mt-1.5'
                : 'text-[10.5px] font-medium text-[#9BB7D9] mt-0.5'
            }`}
          >
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
};

/**
 * Subtle frosted glass card container shared across Dashboard, Lesson Detail, and Settings.
 */
export const GlassCard: React.FC<
  React.HTMLAttributes<HTMLElement> & {
    as?: 'section' | 'div';
    hoverable?: boolean;
  }
> = ({ as = 'section', hoverable = false, className = '', children, ...rest }) => {
  const Tag = as;
  return (
    <Tag
      className={`tp-glass-panel rounded-[22px] ${hoverable ? 'tp-glass-card-hover' : ''} ${className}`}
      {...rest}
    >
      {children}
    </Tag>
  );
};

/**
 * Unified button primitives (Primary blue gradient pill, Accent yellow pill, Secondary white glass pill, Navy pill).
 */
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  size?: 'sm' | 'md' | 'lg';
}

const BUTTON_SIZE_CLASSES = {
  sm: 'h-[34px] px-4 text-[12.5px] gap-1.5',
  md: 'h-[40px] px-5 text-[13.5px] gap-2',
  lg: 'h-[48px] px-6 text-[14.5px] gap-2.5',
} as const;

export const PrimaryButton: React.FC<ButtonProps> = ({
  size = 'md',
  className = '',
  type = 'button',
  ...rest
}) => (
  <button
    type={type}
    className={`inline-flex items-center justify-center rounded-full font-semibold text-white bg-gradient-to-r from-[#0969E8] to-[#0552C2] hover:from-[#1B78F5] hover:to-[#0969E8] shadow-[0_8px_20px_rgba(9,105,232,0.28)] transition-all duration-200 active:scale-[0.98] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0969E8] ${BUTTON_SIZE_CLASSES[size]} ${className}`}
    {...rest}
  />
);

export const AccentButton: React.FC<ButtonProps> = ({
  size = 'md',
  className = '',
  type = 'button',
  ...rest
}) => (
  <button
    type={type}
    className={`inline-flex items-center justify-center rounded-full font-bold text-[#0B2342] bg-gradient-to-b from-[#FFD764] to-[#FFC83D] hover:from-[#FFDE7D] hover:to-[#FFB91A] shadow-[0_8px_20px_rgba(255,200,61,0.34)] transition-all duration-200 active:scale-[0.98] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B2342] ${BUTTON_SIZE_CLASSES[size]} ${className}`}
    {...rest}
  />
);

export const SecondaryButton: React.FC<ButtonProps> = ({
  size = 'md',
  className = '',
  type = 'button',
  ...rest
}) => (
  <button
    type={type}
    className={`inline-flex items-center justify-center rounded-full font-semibold text-[#102A4C] bg-white/85 backdrop-blur-md border border-[#DCE7F7] hover:bg-white hover:border-[#BFD3EE] shadow-[0_4px_14px_rgba(11,35,66,0.06)] transition-all duration-200 active:scale-[0.98] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0969E8] ${BUTTON_SIZE_CLASSES[size]} ${className}`}
    {...rest}
  />
);

export const NavyButton: React.FC<ButtonProps> = ({
  size = 'md',
  className = '',
  type = 'button',
  ...rest
}) => (
  <button
    type={type}
    className={`inline-flex items-center justify-center rounded-full font-semibold text-white bg-gradient-to-r from-[#0B2342] to-[#123562] hover:from-[#10305A] hover:to-[#18447A] shadow-[0_6px_16px_rgba(11,35,66,0.20)] transition-all duration-200 active:scale-[0.98] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0969E8] ${BUTTON_SIZE_CLASSES[size]} ${className}`}
    {...rest}
  />
);

/**
 * Pill-shaped translucent input field with aligned left icon and optional right control.
 */
interface PillInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  leftIcon: React.ReactNode;
  rightSlot?: React.ReactNode;
}

export const PillInput: React.FC<PillInputProps> = ({
  leftIcon,
  rightSlot,
  className = '',
  ...rest
}) => (
  <div className="relative">
    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#4D6483] pointer-events-none flex items-center">
      {leftIcon}
    </span>
    <input
      className={`tp-glass-input w-full h-[48px] rounded-full pl-11 ${
        rightSlot ? 'pr-12' : 'pr-5'
      } text-[14px] font-medium text-[#102A4C] placeholder:text-[#687B96] select-text ${className}`}
      {...rest}
    />
    {rightSlot && (
      <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center">
        {rightSlot}
      </div>
    )}
  </div>
);

/**
 * Smooth animated progress track shared across sidebar, stats cards, and module rows.
 */
export const ProgressTrack: React.FC<{
  percent: number;
  fillClass?: string;
  trackClass?: string;
  heightClass?: string;
  ariaLabel: string;
}> = ({
  percent,
  fillClass = 'bg-gradient-to-r from-[#3989F5] to-[#0969E8]',
  trackClass = 'bg-[#DCE8F8]',
  heightClass = 'h-[6px]',
  ariaLabel,
}) => (
  <div
    className={`w-full ${heightClass} rounded-full ${trackClass} overflow-hidden`}
    role="progressbar"
    aria-valuenow={Math.round(percent)}
    aria-valuemin={0}
    aria-valuemax={100}
    aria-label={ariaLabel}
  >
    <div
      className={`h-full rounded-full ${fillClass} transition-[width] duration-300 ease-out`}
      style={{ width: `${Math.max(0, Math.min(100, percent))}%` }}
    />
  </div>
);
