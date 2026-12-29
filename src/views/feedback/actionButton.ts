import { cva } from 'class-variance-authority';

/** The design system's four buttons. */
export const actionButton = cva(
  'type-h4 focus-ring rounded-card tablet:h-11 tablet:px-6 flex h-10 shrink-0 cursor-pointer items-center justify-center px-4 whitespace-nowrap text-white transition-colors disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      look: {
        plum: 'bg-plum hover:bg-plum-soft',
        blue: 'bg-blue hover:bg-blue-soft',
        navy: 'bg-fg hover:bg-navy-soft',
        danger: 'bg-danger hover:bg-danger-soft',
      },
    },
    defaultVariants: { look: 'plum' },
  },
);
