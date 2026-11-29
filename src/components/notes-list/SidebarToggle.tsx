type Props = {
  isOpen: boolean;
  onToggle: () => void;
};

/** Opens the sidebar drawer on screens narrower than lg. */
const SidebarToggle = ({isOpen, onToggle}: Props) => (
  <button
    aria-controls="sidebar"
    aria-expanded={isOpen}
    aria-label="Show notes"
    className="fixed top-4 left-4 z-20 flex size-8 cursor-pointer items-center justify-center rounded-sm bg-secondary-btn text-secondary-btn-text hover:bg-secondary-btn-hover lg:hidden"
    onClick={onToggle}
    type="button"
  >
    <svg
      aria-hidden="true"
      fill="none"
      height="12"
      stroke="currentColor"
      strokeLinecap="round"
      strokeWidth="1.5"
      viewBox="0 0 16 12"
      width="16"
    >
      <path d="M1 1h14M1 6h14M1 11h14" />
    </svg>
  </button>
);

export default SidebarToggle;
