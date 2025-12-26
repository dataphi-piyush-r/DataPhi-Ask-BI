// src/config/databaseConfig.js
//  Central configuration for all database-specific UI elements
//  Adding new database = just add config here, no component changes needed

import ekfcLogo from "../assets/images/EKFC.png";
import phiLogo from "../assets/images/PhiLogo.png";

//  Database-specific configurations
const databaseConfigs = {
  // ──────────────────────────────────────────────────────────
  // EKFC Airlines Configuration
  // ──────────────────────────────────────────────────────────
  ekfc: {
    id: "ekfc",
    name: "EKFC Airlines",
    logo: ekfcLogo,
    icon: "✈️", //  NEW: Icon for quick identification
    title: "Cross Functional Business Analyst",
    subtitle: "Emirates Flight Catering Analytics",
    description:
      "Ask me anything! I can help with flight operations, catering logistics, and provide data visualizations for airline business intelligence.",
    
    //  Feature bullets shown below description
    features: [
      {
        icon: "✈️",
        label: "Real-time flight data",
        color: "bg-blue-400",
      },
      {
        icon: "📊",
        label: "Catering analytics & insights",
        color: "bg-green-400",
      },
      {
        icon: "🍽️",
        label: "Menu optimization suggestions",
        color: "bg-purple-400",
      },
    ],
    
    //  Quick action cards with sample queries
    quickActions: [
      {
        title: "Flight Operations Analysis",
        query: "Show me today's flight schedule and catering requirements",
        icon: "✈️",
        bgColor: "bg-blue-100",
      },
      {
        title: "Menu Performance",
        query: "Analyze which menu items are most popular on long-haul flights",
        icon: "🍽️",
        bgColor: "bg-green-100",
      },
      {
        title: "Inventory Management",
        query: "Check current inventory levels and predict restocking needs",
        icon: "📦",
        bgColor: "bg-purple-100",
      },
      {
        title: "Cost Analysis",
        query: "Compare catering costs across different flight routes",
        icon: "💰",
        bgColor: "bg-yellow-100",
      },
    ],
  },

  // ──────────────────────────────────────────────────────────
  // Hotel Hospitality Configuration
  // ──────────────────────────────────────────────────────────
  hotel: {
    id: "hotel",
    name: "Hotel Hospitality",
    logo: phiLogo,
    icon: "🏨",
    title: "Hospitality Data Analyst",
    subtitle: "Hotel Operations & Guest Analytics",
    description:
      "Ask me anything! I can help with hotel operations, guest analytics, revenue management, and provide insights for hospitality excellence.",
    
    features: [
      {
        icon: "🏨",
        label: "Real-time occupancy tracking",
        color: "bg-blue-400",
      },
      {
        icon: "📈",
        label: "Revenue optimization insights",
        color: "bg-green-400",
      },
      {
        icon: "⭐",
        label: "Guest satisfaction analysis",
        color: "bg-purple-400",
      },
    ],
    
    quickActions: [
      {
        title: "Room Occupancy Analysis",
        query: "Show me current room occupancy rates and trends",
        icon: "🏨",
        bgColor: "bg-blue-100",
      },
      {
        title: "Revenue Per Room",
        query: "Calculate average revenue per available room (RevPAR) for this month",
        icon: "💵",
        bgColor: "bg-green-100",
      },
      {
        title: "Guest Feedback Summary",
        query: "Summarize recent guest reviews and identify improvement areas",
        icon: "⭐",
        bgColor: "bg-purple-100",
      },
      {
        title: "Booking Trends",
        query: "Analyze booking patterns and predict high-demand periods",
        icon: "📅",
        bgColor: "bg-yellow-100",
      },
    ],
  },

  // ──────────────────────────────────────────────────────────
  // Default/Fallback Configuration
  //  Used when no database selected or invalid database value
  // ──────────────────────────────────────────────────────────
  default: {
    id: "default",
    name: "AI Assistant",
    logo: phiLogo, //  Use generic/company logo
    icon: "🤖",
    title: "AI-Powered Business Analyst",
    subtitle: "Intelligent Data Analysis Platform",
    description:
      "Ask me anything! I can help with questions, provide explanations, and show you data visualizations when relevant.",
    
    features: [
      {
        icon: "🤖",
        label: "Real-time streaming responses",
        color: "bg-blue-400",
      },
      {
        icon: "📊",
        label: "Interactive charts and visualizations",
        color: "bg-green-400",
      },
      {
        icon: "💬",
        label: "Context-aware conversations",
        color: "bg-purple-400",
      },
    ],
    
    quickActions: [
      {
        title: "Real-time Data Analysis",
        query: "Analyze sales data from the last quarter and provide insights.",
        icon: "📊",
        bgColor: "bg-blue-100",
      },
      {
        title: "Market Trends",
        query: "What are the current market trends in the tech industry?",
        icon: "📈",
        bgColor: "bg-green-100",
      },
      {
        title: "Customer Feedback Summary",
        query: "Summarize customer feedback from recent surveys.",
        icon: "🗣️",
        bgColor: "bg-purple-100",
      },
      {
        title: "Predictive Analysis",
        query: "Predict next month's sales based on historical data.",
        icon: "🔮",
        bgColor: "bg-yellow-100",
      },
    ],
  },
};

/**
 *  Helper function to get configuration for a specific database
 * 
 * @param {string|null|undefined} databaseId - Database identifier (e.g., "ekfc", "hotel")
 * @returns {Object} Database configuration object
 * 
 * @example
 * getDatabaseConfig("ekfc")   → Returns EKFC config
 * getDatabaseConfig("hotel")  → Returns Hotel config
 * getDatabaseConfig(null)     → Returns default config
 * getDatabaseConfig("invalid")→ Returns default config (with warning)
 */
export const getDatabaseConfig = (databaseId) => {
  //  No database selected - return default
  if (!databaseId) {

    return databaseConfigs.default;
  }

  //  Normalize to lowercase for case-insensitive matching
  const normalizedId = databaseId.toLowerCase();
  const config = databaseConfigs[normalizedId];

  //  Invalid database - return default with warning
  if (!config) {

    return databaseConfigs.default;
  }


  return config;
};

/**
 *  Get list of all available databases
 * Useful for database switcher dropdown (future feature)
 */
export const getAllDatabases = () => {
  return Object.keys(databaseConfigs)
    .filter(key => key !== 'default') // Exclude default from list
    .map(key => ({
      id: key,
      name: databaseConfigs[key].name,
      icon: databaseConfigs[key].icon,
    }));
};

export default databaseConfigs;
