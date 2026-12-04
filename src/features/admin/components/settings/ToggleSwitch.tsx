interface ToggleSwitchProps {
  checked: boolean;
  onChange: () => void;
  title?: string;
  size?: 'sm' | 'md';
  disabled?: boolean;
}

export default function ToggleSwitch({
  checked,
  onChange,
  title,
  size = 'sm',
  disabled = false,
}: ToggleSwitchProps) {
  const isSm = size === 'sm';

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      title={title}
      disabled={disabled}
      onClick={(e) => {
        e.stopPropagation();
        if (!disabled) onChange();
      }}
      className={`relative inline-flex shrink-0 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 ${
        checked ? 'bg-blue-600' : 'bg-gray-300'
      } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'} ${
        isSm ? 'h-5 w-9' : 'h-6 w-11'
      }`}
    >
      <span
        className={`inline-block transform rounded-full bg-white shadow transition-transform ${
          isSm ? 'h-3.5 w-3.5' : 'h-4 w-4'
        } ${
          checked
            ? isSm
              ? 'translate-x-4.5'
              : 'translate-x-6'
            : 'translate-x-1'
        }`}
      />
    </button>
  );
}