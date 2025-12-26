import React from "react";

const ToggleSwitch = ({
  isOn,
  onToggle,
  onColor = "bg-blue-500",
  offColor = "bg-gray-300",
  size = "md",
  disabled = false,
  label,
  labelPosition = "right", // "left", "right", "top", "bottom"
}) => {
  const sizeClasses = {
    sm: {
      track: "w-8 h-4",
      thumb: "w-3 h-3",
      translate: "translate-x-4",
    },
    md: {
      track: "w-11 h-6",
      thumb: "w-5 h-5",
      translate: "translate-x-5",
    },
    lg: {
      track: "w-14 h-7",
      thumb: "w-6 h-6",
      translate: "translate-x-7",
    },
  };

  const { track, thumb, translate } = sizeClasses[size];

  const ToggleElement = () => (
    <button
      onClick={onToggle}
      disabled={disabled}
      className={`
        dark:text-white 
        relative inline-flex items-center ${track} rounded-full transition-colors duration-200 ease-in-out
        ${isOn ? onColor : offColor}
        ${
          disabled
            ? "opacity-50 cursor-not-allowed"
            : "cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        }
      `}
      role="switch"
      aria-checked={isOn}
      aria-label={label || "Toggle switch"}
    >
      <span
        className={`
          ${thumb} bg-white rounded-full shadow-lg transform transition-transform duration-200 ease-in-out
          ${isOn ? translate : "translate-x-0"}
        `}
      />
    </button>
  );

  if (!label) {
    return <ToggleElement />;
  }

  const labelElement = (
    <span
      className={`text-sm ${
        disabled ? "text-gray-400" : "text-gray-700 dark:text-white "
      }`}
    >
      {label}
    </span>
  );

  const flexDirection = {
    left: "flex-row-reverse",
    right: "flex-row",
    top: "flex-col-reverse",
    bottom: "flex-col",
  };

  const gap =
    labelPosition === "top" || labelPosition === "bottom" ? "gap-1" : "gap-2";

  return (
    <div className={`flex items-center ${flexDirection[labelPosition]} ${gap}`}>
      <ToggleElement />
      {labelElement}
    </div>
  );
};

export default ToggleSwitch;
