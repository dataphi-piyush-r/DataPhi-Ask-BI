import React from "react";

const UIPreviewCard = ({ mode, isSelected, onClick }) => {
  const config = {
    collapsible: {
      icon: "🗂️",
      title: "Collapsible",
      description: "Expand sections on demand",
      preview: (
        <svg width="100" height="80" viewBox="0 0 100 80" className="mx-auto">
          {/* Data Table - expanded */}
          <rect x="5" y="5" width="90" height="15" rx="3" fill="currentColor" opacity="0.3" />
          <text x="10" y="15" fontSize="6" fill="currentColor">📊 Data Table</text>
          <rect x="5" y="22" width="90" height="8" rx="2" fill="currentColor" opacity="0.1" />
          
          {/* Quick Insights - expanded */}
          <rect x="5" y="32" width="90" height="15" rx="3" fill="currentColor" opacity="0.3" />
          <text x="10" y="42" fontSize="6" fill="currentColor">💡 Quick Insights</text>
          
          {/* Collapsed sections */}
          <rect x="5" y="50" width="90" height="8" rx="2" fill="currentColor" opacity="0.15" />
          <rect x="5" y="60" width="90" height="8" rx="2" fill="currentColor" opacity="0.15" />
          <rect x="5" y="70" width="90" height="8" rx="2" fill="currentColor" opacity="0.15" />
        </svg>
      ),
    },

tab: {
  icon: "📑",
  title: "Tabs",
  description: "Navigate sections with tabs",
  preview: (
    <svg width="100" height="80" viewBox="0 0 100 80" className="mx-auto">
      {/* Tab headers with labels */}
      {/* Active tab - Data Table */}
      <rect x="5" y="5" width="20" height="12" rx="2" fill="currentColor" opacity="0.5" />
      <text x="15" y="13" fontSize="5" fill="currentColor" textAnchor="middle" opacity="0.8">Table</text>
      
      {/* Inactive tabs */}
      <rect x="27" y="5" width="20" height="12" rx="2" fill="currentColor" opacity="0.15" />
      <text x="37" y="13" fontSize="5" fill="currentColor" textAnchor="middle" opacity="0.4">Insights</text>
      
      <rect x="49" y="5" width="20" height="12" rx="2" fill="currentColor" opacity="0.15" />
      <text x="59" y="13" fontSize="5" fill="currentColor" textAnchor="middle" opacity="0.4">Perf</text>
      
      <rect x="71" y="5" width="24" height="12" rx="2" fill="currentColor" opacity="0.15" />
      <text x="83" y="13" fontSize="5" fill="currentColor" textAnchor="middle" opacity="0.4">Charts</text>
      
      {/* Underline for active tab */}
      <rect x="5" y="16" width="20" height="2" rx="1" fill="currentColor" opacity="0.6" />
      
      {/* Content area border */}
      <rect x="5" y="19" width="90" height="56" rx="3" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.3" />
      
      {/* Table-like content to show it's data */}
      <rect x="10" y="26" width="80" height="6" rx="1" fill="currentColor" opacity="0.35" />
      <rect x="10" y="34" width="80" height="3" rx="1" fill="currentColor" opacity="0.15" />
      <rect x="10" y="39" width="80" height="3" rx="1" fill="currentColor" opacity="0.15" />
      <rect x="10" y="44" width="80" height="3" rx="1" fill="currentColor" opacity="0.15" />
      <rect x="10" y="49" width="80" height="3" rx="1" fill="currentColor" opacity="0.15" />
      
      {/* Small arrow indicator on active tab */}
      <path d="M 15 18 L 17 20 L 13 20 Z" fill="currentColor" opacity="0.4" />
    </svg>
  ),
}

  };

  const { icon, title, description, preview } = config[mode];

  return (
    <button
      onClick={onClick}
      className={`
        relative w-full p-4 transition-all duration-200 border-2 rounded-lg
        ${
          isSelected
            ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20 shadow-md"
            : "border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-blue-300 dark:hover:border-blue-600 hover:shadow-sm"
        }
      `}
    >
      {/* Selection indicator */}
      {isSelected && (
        <div className="absolute flex items-center justify-center w-6 h-6 text-white bg-blue-500 rounded-full -top-2 -right-2">
          <span className="text-sm">✓</span>
        </div>
      )}

      {/* Icon */}
      <div className="mb-3 text-3xl">{icon}</div>

      {/* Title */}
      <h4 className="mb-1 text-sm font-semibold text-gray-900 dark:text-gray-100">
        {title}
      </h4>

      {/* Description */}
      <p className="mb-3 text-xs text-gray-600 dark:text-gray-400">
        {description}
      </p>

      {/* Preview */}
      <div className="text-gray-700 dark:text-gray-300">{preview}</div>
    </button>
  );
};

export default UIPreviewCard;
