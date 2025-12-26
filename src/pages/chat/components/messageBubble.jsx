import { ZoomIn } from "lucide-react";
import React from "react";
import Chart from "react-apexcharts";
import useSettingsStore from "../../../stores/settingsStore";
import PhAILogo from "../../../assets/images/PhiLogo.jpg"; // NEW: bot avatar logo

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

//  NEW: Smart content parser - separates main analysis, chart explanation, and follow-up
const parseMessageContent = (content) => {
  if (!content) return { main: "", chartExplanation: "", followUp: "" };

  // NEW: Smart follow-up question generator (Perplexity-style)
  // const generateSmartFollowUps = (message) => {
  //   const suggestions = [];

  //   // Extract structured data
  //   const hasTable = !!message?.structured_output?.data_table;
  //   const hasPerf = !!message?.structured_output?.performance_summary;
  //   const hasBiz = !!message?.structured_output?.business_insights;
  //   const hasCharts =
  //     Array.isArray(message?.charts) && message.charts.length > 0;

  //   // 1. If there's a data table, suggest deeper analysis
  //   if (hasTable) {
  //     const tableMeta = message.structured_output.data_table;
  //     if (tableMeta.row_count > 5) {
  //       suggestions.push("What are the top 3 performers in this data");
  //     }
  //     if (tableMeta.column_names?.length > 3) {
  //       suggestions.push("Show me trends over time for these metrics");
  //     }
  //   }

  //   // 2. If there's performance data, suggest investigation
  //   if (hasPerf) {
  //     const perf = message.structured_output.performance_summary;
  //     if (perf.key_metrics?.length > 0) {
  //       suggestions.push("Why did these metrics change");
  //     }
  //     if (perf.strategic_recommendations?.length > 0) {
  //       suggestions.push("How can I implement these recommendations");
  //     }
  //   }

  //   // 3. If there's business insights, suggest action items
  //   if (hasBiz) {
  //     const biz = message.structured_output.business_insights;
  //     if (biz.trends_identified?.length > 0) {
  //       suggestions.push("What caused these trends");
  //     }
  //     if (biz.actionable_recommendations?.length > 0) {
  //       suggestions.push("Give me a step-by-step action plan");
  //     }
  //   }

  //   // 4. If there are charts, suggest different views
  //   if (hasCharts) {
  //     suggestions.push("Show this data in a different format");
  //     suggestions.push("What are the outliers in this visualization");
  //   }

  //   // 5. Generic smart suggestions based on context
  //   if (suggestions.length < 3) {
  //     suggestions.push("Break this down further");
  //     suggestions.push("Compare this with industry benchmarks");
  //   }

  //   // Return max 5 suggestions (Miller's Law)
  //   return suggestions.slice(0, 5);
  // };

  // Split by common patterns
  const lines = content.split("\n");
  let main = [];
  let chartExplanation = [];
  let followUp = [];
  let currentSection = "main";

  for (const line of lines) {
    const lowerLine = line.toLowerCase();

    // Detect chart explanation section
    if (
      lowerLine.includes("chart above") ||
      lowerLine.includes("visualization") ||
      lowerLine.includes("the line chart") ||
      lowerLine.includes("the bar chart") ||
      lowerLine.includes("as shown in") ||
      lowerLine.includes("as illustrated") ||
      (lowerLine.includes("shows") && lowerLine.includes("trend"))
    ) {
      currentSection = "chartExplanation";
    }

    // Detect follow-up question section
    // if (
    //   lowerLine.includes("would you like") ||
    //   lowerLine.includes("shall i") ||
    //   lowerLine.includes("do you want") ||
    //   lowerLine.includes("need more") ||
    //   lowerLine.includes("any other")
    // ) {
    //   currentSection = "followUp";
    // }

    // Add line to appropriate section
    if (currentSection === "main") main.push(line);
    else if (currentSection === "chartExplanation") chartExplanation.push(line);
    // else if (currentSection === "followUp") followUp.push(line);
  }

  return {
    main: main.join("\n").trim(),
    chartExplanation: chartExplanation.join("\n").trim(),
    followUp: followUp.join("\n").trim(),
  };
};

// NEW: Smart follow-up question generator (Perplexity-style)
const generateSmartFollowUps = (message) => {
  const suggestions = [];

  // Extract structured data
  const hasTable = !!message?.structured_output?.data_table;
  const hasPerf = !!message?.structured_output?.performance_summary;
  const hasBiz = !!message?.structured_output?.business_insights;
  const hasCharts = Array.isArray(message?.charts) && message.charts.length > 0;

  // 1. If there's a data table, suggest deeper analysis
  if (hasTable) {
    const tableMeta = message.structured_output.data_table;
    if (tableMeta.row_count > 5) {
      suggestions.push("What are the top 3 performers in this data");
    }
    if (tableMeta.column_names?.length > 3) {
      suggestions.push("Show me trends over time for these metrics");
    }
  }

  // 2. If there's performance data, suggest investigation
  if (hasPerf) {
    const perf = message.structured_output.performance_summary;
    if (perf.key_metrics?.length > 0) {
      suggestions.push("Why did these metrics change");
    }
    if (perf.strategic_recommendations?.length > 0) {
      suggestions.push("How can I implement these recommendations");
    }
  }

  // 3. If there's business insights, suggest action items
  if (hasBiz) {
    const biz = message.structured_output.business_insights;
    if (biz.trends_identified?.length > 0) {
      suggestions.push("What caused these trends");
    }
    if (biz.actionable_recommendations?.length > 0) {
      suggestions.push("Give me a step-by-step action plan");
    }
  }

  // 4. If there are charts, suggest different views
  if (hasCharts) {
    suggestions.push("Show this data in a different format");
    suggestions.push("What are the outliers in this visualization");
  }

  // 5. Generic smart suggestions based on context
  if (suggestions.length < 3) {
    suggestions.push("Break this down further");
    suggestions.push("Compare this with industry benchmarks");
  }

  // Return max 5 suggestions (Miller's Law)
  return suggestions.slice(0, 5);
};

const extractChartConfig = (chartData) => {
  return chartData.config || {};
};
const extractChartData = (chartData) => {
  return chartData.chart_data || chartData.data || [];
};

// NEW: Smart date formatter for table cells
const formatDateInCell = (content) => {
  if (!content || typeof content !== "string") return content;

  const text = content.trim();

  // Pattern 1: DD/MM/YYYY or MM/DD/YYYY (01/02/2025)
  const slashDateMatch = text.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (slashDateMatch) {
    const [_, first, second, year] = slashDateMatch;
    // Assume MM/DD/YYYY format (US standard)
    const month = parseInt(first);
    const day = parseInt(second);

    const monthNames = [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ];

    if (month >= 1 && month <= 12) {
      // If day is 01, assume month-only data
      if (day === 1) {
        return `${monthNames[month - 1]} ${year}`;
      }
      // Otherwise show full date
      return `${monthNames[month - 1]} ${day}, ${year}`;
    }
  }

  // Pattern 2: YYYY-MM-DD (2025-02-01)
  const isoDateMatch = text.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoDateMatch) {
    const [_, year, month, day] = isoDateMatch;
    const monthNames = [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ];

    const m = parseInt(month);
    const d = parseInt(day);

    if (m >= 1 && m <= 12) {
      if (d === 1) {
        return `${monthNames[m - 1]} ${year}`;
      }
      return `${monthNames[m - 1]} ${d}, ${year}`;
    }
  }

  // Pattern 3: ISO with time (2025-02-01T00:00:00)
  const isoTimeMatch = text.match(/^(\d{4})-(\d{2})-(\d{2})T/);
  if (isoTimeMatch) {
    const [_, year, month, day] = isoTimeMatch;
    const monthNames = [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ];

    const m = parseInt(month);
    const d = parseInt(day);

    if (m >= 1 && m <= 12) {
      if (d === 1) {
        return `${monthNames[m - 1]} ${year}`;
      }
      return `${monthNames[m - 1]} ${d}, ${year}`;
    }
  }

  // No date pattern found, return original
  return content;
};

const highlightMetrics = (text) => {
  if (!text || typeof text !== "string") return text;

  // Pattern 1: Money amounts ($59.3 million, $49.7M)
  const moneyRegex = /(\$[\d,]+\.?\d*\s?(?:million|billion|M|B|K)?)/gi;

  // Pattern 2: Percentages (17.3%, 15-20%)
  const percentRegex = /([\d.]+%|[\d.]+-[\d.]+%)/g;

  let result = text;

  // Replace money amounts
  result = result.replace(
    moneyRegex,
    '<span class="metric-highlight">$1</span>'
  );

  // Replace percentages (detect positive/negative)
  result = result.replace(percentRegex, (match) => {
    // Check if preceded by "increase", "growth", "up" (positive)
    const matchIndex = text.indexOf(match);
    const precedingText = text
      .slice(Math.max(0, matchIndex - 50), matchIndex)
      .toLowerCase();
    const isPositive = /increase|growth|up|higher|gain|rose|improved/i.test(
      precedingText
    );
    const isNegative = /decrease|decline|down|lower|loss|fell|dropped/i.test(
      precedingText
    );

    if (isPositive) {
      return `<span class="percentage-positive">${match} ↑</span>`;
    } else if (isNegative) {
      return `<span class="percentage-negative">${match} ↓</span>`;
    } else {
      return `<span class="metric-highlight">${match}</span>`;
    }
  });

  return result;
};

const MdComponent = ({ content }) => {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        // H1: Main title with gradient accent
        h1: ({ node, children, ...props }) => (
          <h1 
            className="pb-3 mt-0 mb-4 text-2xl font-bold text-gray-900 border-b-2 border-blue-500 dark:text-white dark:border-blue-400" 
            {...props}
          >
            {children}
          </h1>
        ),
        // H2: Section headers with colored left border
        h2: ({ node, children, ...props }) => (
          <div className="p-3 pl-4 mt-6 mb-3 border-l-4 border-blue-500 rounded-r-lg bg-gradient-to-r from-blue-50 to-transparent dark:from-blue-900/20 dark:to-transparent dark:border-blue-400">
            <h2 className="m-0 text-lg font-semibold text-blue-900 dark:text-blue-100" {...props}>
              {children}
            </h2>
          </div>
        ),
        // H3: Subsection headers with subtle accent
        h3: ({ node, children, ...props }) => (
          <h3 className="flex items-center gap-2 mt-4 mb-2 text-base font-semibold text-gray-800 dark:text-gray-200" {...props}>
            <span className="w-1.5 h-1.5 bg-blue-500 rounded-full"></span>
            {children}
          </h3>
        ),
        // P: Enhanced paragraphs with better readability
        p: ({ children, ...props }) => (
          <p className="mt-0 mb-3 leading-relaxed text-gray-800 dark:text-gray-100 text-[15px]" {...props}>
            {children}
          </p>
        ),
        
        // UL: Unordered lists (custom bullets)
        ul: ({ children, ...props }) => (
          <ul className="pl-0 mt-2 mb-4 space-y-2 list-none" {...props}>
            {children}
          </ul>
        ),
        
        // OL: Ordered lists (native numbering)
        ol: ({ children, ...props }) => (
          <ol className="pl-6 mt-2 mb-4 space-y-2 list-decimal marker:text-gray-700 dark:marker:text-gray-300 marker:font-medium" {...props}>
            {children}
          </ol>
        ),
        
        // LI: Smart list items (detects parent type)
        li: ({ children, node, ...props }) => {
          // Detect if parent is <ol> or <ul>
          const parentName = node?.parent?.tagName;
          
          // For ordered lists: use native numbering
          if (parentName === 'ol') {
            return (
              <li className="pl-2 leading-relaxed text-[15px] text-gray-800 dark:text-gray-100" {...props}>
                {children}
              </li>
            );
          }
          
          // For unordered lists: custom blue bullet
          return (
            <li className="flex items-start gap-2.5 leading-relaxed text-[15px] pl-0" {...props}>
              <span className="inline-block w-1.5 h-1.5 mt-2 bg-blue-500 dark:bg-blue-400 rounded-full flex-shrink-0" aria-hidden="true"></span>
              <span className="flex-1 text-gray-800 dark:text-gray-100">{children}</span>
            </li>
          );
        },
        // Wrap tables to allow horizontal scrolling on small screens
        table: ({ node, children, ...props }) => {
          const VISIBLE_ROWS = 10; // NEW: show 10 rows then scroll
          const tableRef = React.useRef(null); // NEW
          const [maxHeightPx, setMaxHeightPx] = React.useState(null); // NEW

          React.useLayoutEffect(() => {
            const tableEl = tableRef.current;
            if (!tableEl) return;

            const theadEl = tableEl.querySelector("thead");
            const firstRowEl = tableEl.querySelector("tbody tr");

            const headerH = theadEl?.offsetHeight ?? 0;
            const rowH = firstRowEl?.offsetHeight ?? 0;

            if (!rowH) return;
            setMaxHeightPx(headerH + rowH * VISIBLE_ROWS);
          }, [children]);

          return (
            <div
              className="my-2 overflow-auto"
              style={
                maxHeightPx ? { maxHeight: `${maxHeightPx}px` } : undefined
              } // NEW
            >
              <table
                ref={tableRef} // NEW
                className="w-full min-w-full text-sm border border-collapse border-gray-200 table-auto dark:border-gray-700"
                {...props}
              >
                {children}
              </table>
            </div>
          );
        },

        // NEW: keep thead normal; sticky behavior handled by <th>
        thead: ({ node, children, ...props }) => (
          <thead className="bg-gray-50 dark:bg-gray-700" {...props}>
            {children}
          </thead>
        ),

        // NEW: sticky header cells (works best + allows CSS override via `.copilot-table-wrapper th.sticky`)
        th: ({ node, children, ...props }) => (
          <th
            className="sticky top-0 z-20 px-3 py-2 text-xs font-medium tracking-wider text-left text-gray-600 uppercase border border-gray-200 shadow-sm dark:text-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-700" // NEW
            {...props}
          >
            {children}
          </th>
        ),

        tbody: ({ node, children, ...props }) => (
          <tbody
            className="bg-white divide-y divide-gray-200 dark:bg-gray-800 dark:divide-gray-700"
            {...props}
          >
            {children}
          </tbody>
        ),

        td: ({ node, children, ...props }) => {
          // NEW: Format dates in table cells
          const formattedChildren = React.Children.map(children, (child) => {
            if (typeof child === "string") {
              return formatDateInCell(child);
            }
            return child;
          });

          return (
            <td
              className="px-3 py-2 text-gray-800 align-top border border-gray-200 dark:border-gray-700 dark:text-gray-100"
              {...props}
            >
              {formattedChildren}
            </td>
          );
        },

        tr: ({ node, children, ...props }) => <tr {...props}>{children}</tr>,
      }}
    >
      {content}
    </ReactMarkdown>
  );
};

const StructuredOutputSection = ({ structuredOutput }) => {
  if (!structuredOutput) return null;

  const { performance_summary, business_insights, data_table } =
    structuredOutput;

  return (
    <div className="mt-4 space-y-4">
      <div className="space-y-3">
        {/* Performance Summary */}
        {performance_summary && (
          <div className="p-4 border border-purple-200 rounded-lg dark:border-purple-700 bg-purple-50/60 dark:bg-purple-900/20">
            <h3 className="mb-3 text-sm font-semibold text-purple-900 dark:text-purple-100">
              Performance Summary
            </h3>
            {performance_summary.executive_summary && (
              <p
                className="mb-3 text-sm leading-relaxed text-gray-800 dark:text-gray-100"
                dangerouslySetInnerHTML={{
                  __html: highlightMetrics(
                    performance_summary.executive_summary
                  ),
                }}
              />
            )}
            {Array.isArray(performance_summary.key_metrics) &&
              performance_summary.key_metrics.length > 0 && (
                <div>
                  <p className="section-subhead">Key metrics</p>
                  <ul className="pl-5 space-y-2 list-disc">
                    {performance_summary.key_metrics.map((m, idx) => (
                      <li
                        key={idx}
                        className="text-sm leading-relaxed text-gray-800 dark:text-gray-100"
                        dangerouslySetInnerHTML={{
                          __html: highlightMetrics(m),
                        }}
                      />
                    ))}
                  </ul>
                </div>
              )}
          </div>
        )}

        {/* Business Insights */}
        {business_insights && (
          <div className="p-4 border rounded-lg border-emerald-200 dark:border-emerald-700 bg-emerald-50/60 dark:bg-emerald-900/20">
            <h3 className="mb-3 text-sm font-semibold text-emerald-900 dark:text-emerald-100">
              Business Insights
            </h3>

            {Array.isArray(business_insights.key_findings) &&
              business_insights.key_findings.length > 0 && (
                <div className="mb-3">
                  <p className="section-subhead">Key findings</p>
                  <ul className="pl-5 space-y-2 list-disc">
                    {business_insights.key_findings.map((f, idx) => (
                      <li
                        key={idx}
                        className="text-sm leading-relaxed text-gray-800 dark:text-gray-100"
                        dangerouslySetInnerHTML={{
                          __html: highlightMetrics(f),
                        }}
                      />
                    ))}
                  </ul>
                </div>
              )}

            {Array.isArray(business_insights.actionable_recommendations) &&
              business_insights.actionable_recommendations.length > 0 && (
                <div className="mt-3">
                  <p className="section-subhead">Actionable recommendations</p>
                  <ul className="pl-5 space-y-2 list-disc">
                    {business_insights.actionable_recommendations.map(
                      (r, idx) => (
                        <li
                          key={idx}
                          className="text-sm leading-relaxed text-gray-800 dark:text-gray-100"
                          dangerouslySetInnerHTML={{
                            __html: highlightMetrics(r),
                          }}
                        />
                      )
                    )}
                  </ul>
                </div>
              )}
          </div>
        )}

        {/* Data Table */}
        {data_table && data_table.markdown_table && (
          <div className="p-3 border border-blue-200 rounded-lg dark:border-blue-700 bg-blue-50/60 dark:bg-blue-900/20">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-semibold text-blue-900 dark:text-blue-100">
                Data Table
              </h3>
              <span className="text-[11px] text-gray-600 dark:text-gray-300">
                {data_table.row_count} rows •{" "}
                {data_table.column_names?.length || 0} columns
              </span>
            </div>
            {/* Reuse markdown renderer so tables get your existing styling */}
            <MdComponent content={data_table.markdown_table} />
          </div>
        )}
      </div>
    </div>
  );
};


// Helper to strip markdown tables from content (improved)
const stripMarkdownTables = (content) => {
  if (!content) return content;

  const lines = content.split("\n");
  let result = [];
  let inTable = false;
  let tableStartIndex = -1;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    // Detect table start
    if (line.startsWith("|") && line.endsWith("|") && !inTable) {
      inTable = true;
      tableStartIndex = i;
      continue;
    }

    // If in table
    if (inTable) {
      // Check if line is still part of table
      if (line.startsWith("|") && line.endsWith("|")) {
        continue; // Skip table line
      } else {
        // End of table
        inTable = false;
        // Don't skip this line, it's after the table
        result.push(lines[i]);
      }
    } else {
      // Not in table, keep the line
      result.push(lines[i]);
    }
  }

  return result.join("\n").trim();
};

// Helper to remove "Key Observations" section
const stripKeyObservations = (content) => {
  if (!content) return content;

  const keyObsMatch = content.match(/##?\s*Key Observations?:?/i);
  if (keyObsMatch) {
    return content.substring(0, keyObsMatch.index).trim();
  }

  return content;
};

// NEW: Headless Tabs with colorful headers (data viz theme)
const Tabs = ({ tabs, initialIndex = 0, className = "" }) => {
  const [index, setIndex] = React.useState(initialIndex);

  // NEW: Color mapping for each tab type
  const getTabColors = (label) => {
    const colorMap = {
      "Data Table": {
        inactive:
          "bg-blue-50 text-blue-700 hover:bg-blue-100 dark:bg-blue-900/20 dark:text-blue-300 dark:hover:bg-blue-900/30",
        active: "bg-blue-500 text-white dark:bg-blue-600",
      },
      "Quick Insights": {
        inactive:
          "bg-amber-50 text-amber-700 hover:bg-amber-100 dark:bg-amber-900/20 dark:text-amber-300 dark:hover:bg-amber-900/30",
        active: "bg-amber-500 text-white dark:bg-amber-600",
      },
       "Key Metrics": {
        inactive:
          "bg-purple-50 text-purple-700 hover:bg-purple-100 dark:bg-purple-900/20 dark:text-purple-300 dark:hover:bg-purple-900/30",
        active: "bg-purple-500 text-white dark:bg-purple-600",
      },
      "Business Insights": {
        inactive:
          "bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-900/20 dark:text-emerald-300 dark:hover:bg-emerald-900/30",
        active: "bg-emerald-500 text-white dark:bg-emerald-600",
      },
      Visualization: {
        inactive:
          "bg-orange-50 text-orange-700 hover:bg-orange-100 dark:bg-orange-900/20 dark:text-orange-300 dark:hover:bg-orange-900/30",
        active: "bg-orange-500 text-white dark:bg-orange-600",
      },
    };

    return (
      colorMap[label] || {
        inactive:
          "bg-gray-50 text-gray-700 hover:bg-gray-100 dark:bg-gray-900/20 dark:text-gray-300",
        active: "bg-gray-500 text-white dark:bg-gray-600",
      }
    );
  };

  return (
    <div className={className}>
      <div
        role="tablist"
        aria-label="Analytics sections"
        className="flex gap-0 bg-white border-b border-gray-200 dark:bg-gray-800 dark:border-gray-700" // NEW: gap-0 for connected tabs
      >
        {tabs.map((t, i) => {
          const colors = getTabColors(t.label); // NEW: Get colors for this tab
          const isActive = index === i;

          return (
            <button
              key={t.id}
              role="tab"
              aria-selected={isActive}
              aria-controls={`${t.id}-panel`}
              id={`${t.id}-tab`}
              onClick={() => setIndex(i)}
              className={`
                flex-1 px-3 py-2.5 text-xs font-semibold transition-all duration-200
                whitespace-nowrap
                ${isActive ? colors.active : colors.inactive}
              `}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id={`${tabs[index]?.id}-panel`}
        aria-labelledby={`${tabs[index]?.id}-tab`}
        className={`p-2 border border-gray-200 sm:p-3 dark:border-gray-700 rounded-b-xl bg-white dark:bg-gray-900 transition-all duration-300 ${
          tabs[index]?.id === "data-table" ? "" : "min-h-[200px]" // NEW: Only for non-table tabs
        }`}
      >
        {tabs[index]?.render()}
      </div>
    </div>
  );
};

// New: Build ordered tabs from message, preserving data-first
const buildTabs = ({
  message,
  darkMode,
  MdComponent,
  renderChart,
  chartExplanation,
}) => {
  const hasTable = !!message?.structured_output?.data_table?.markdown_table;
  const hasPerf = !!message?.structured_output?.performance_summary;
  const hasBiz = !!message?.structured_output?.business_insights;
  const hasCharts = Array.isArray(message?.charts) && message.charts.length > 0;

  const tabs = [];

  //  Data Table
  if (hasTable) {
    tabs.push({
      id: "data-table",
      label: "Data Table",
      render: () => (
        <div className="overflow-hidden rounded-lg">
          <div className="flex items-center justify-between px-4 py-2 border-b border-gray-200 bg-gray-50 dark:bg-gray-800 dark:border-gray-700">
            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">
              Data Table
            </h3>
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {message.structured_output.data_table.row_count} rows •{" "}
              {message.structured_output.data_table.column_names?.length || 0}{" "}
              columns
            </span>
          </div>
          <div className="overflow-x-auto">
            <div className="copilot-table-wrapper">
              <MdComponent
                content={message.structured_output.data_table.markdown_table}
              />
            </div>
          </div>
        </div>
      ),
    });
  }

  //  Quick Insights 
  const hasQuick =
    (message?.structured_output?.performance_summary?.key_metrics?.length || 0) > 0 ||
    (message?.structured_output?.business_insights?.key_findings?.length || 0) > 0;

  if (hasQuick) {
    const metrics =
      message.structured_output.performance_summary?.key_metrics?.slice(0, 3) || [];
    const findings =
      message.structured_output.business_insights?.key_findings?.slice(0, 2) || [];
    const topRec =
      message.structured_output.performance_summary?.strategic_recommendations?.[0] ||
      message.structured_output.business_insights?.actionable_recommendations?.[0];

    tabs.push({
      id: "quick-insights",
      label: "Quick Insights",
      render: () => (
        <div className="space-y-2">
          <ul className="space-y-1.5 text-xs">
            {metrics.map((m, idx) => (
              <li key={`metric-${idx}`} className="flex items-start gap-2">
                <span className="text-amber-600 dark:text-amber-400 mt-0.5">•</span>
                <span>{m}</span>
              </li>
            ))}

            {findings.map((f, idx) => (
              <li key={`finding-${idx}`} className="flex items-start gap-2">
                <span className="text-blue-600 dark:text-blue-400 mt-0.5">•</span>
                <span>{f}</span>
              </li>
            ))}

            {topRec && (
              <li className="flex items-start gap-2 pt-1 border-t border-amber-200 dark:border-amber-700">
                <span className="mt-0.5">★</span>
                <span className="font-medium">{topRec}</span>
              </li>
            )}
          </ul>
        </div>
      ),
    });
  }

  // Key Metrics 
  if (hasPerf) {
    tabs.push({
      id: "performance",
      label: "Key Metrics",
      render: () => {
        const ps = message.structured_output.performance_summary;
        return (
          <div className="space-y-3">
            {/* REMOVED: Executive summary - showing ONLY key metrics */}
            {Array.isArray(ps?.key_metrics) && ps.key_metrics.length > 0 && (
              <div>
                <ul className="pl-5 space-y-2 text-sm list-disc">
                  {ps.key_metrics.map((m, idx) => (
                    <li
                      key={idx}
                      className="leading-relaxed text-gray-800 dark:text-gray-100"
                      dangerouslySetInnerHTML={{ __html: highlightMetrics(m) }}
                    />
                  ))}
                </ul>
              </div>
            )}
          </div>
        );
      },
    });
  }

  //  Business Insights 
  if (hasBiz) {
    tabs.push({
      id: "business",
      label: "Business Insights",
      render: () => {
        const bi = message.structured_output.business_insights;
        return (
          <div className="space-y-3">
            {Array.isArray(bi?.key_findings) && bi.key_findings.length > 0 && (
              <div>
                <p className="section-subhead">Key findings</p>
                <ul className="pl-5 space-y-2 text-sm list-disc">
                  {bi.key_findings.map((f, idx) => (
                    <li
                      key={idx}
                      className="leading-relaxed text-gray-800 dark:text-gray-100"
                      dangerouslySetInnerHTML={{ __html: highlightMetrics(f) }}
                    />
                  ))}
                </ul>
              </div>
            )}

            {Array.isArray(bi?.trends_identified) && bi.trends_identified.length > 0 && (
              <div>
                <p className="section-subhead">Trends</p>
                <ul className="pl-5 space-y-2 text-sm list-disc">
                  {bi.trends_identified.map((t, idx) => (
                    <li
                      key={idx}
                      className="leading-relaxed text-gray-800 dark:text-gray-100"
                      dangerouslySetInnerHTML={{ __html: highlightMetrics(t) }}
                    />
                  ))}
                </ul>
              </div>
            )}

            {Array.isArray(bi?.actionable_recommendations) &&
              bi.actionable_recommendations.length > 0 && (
                <div>
                  <p className="section-subhead">Actionable recommendations</p>
                  <ul className="pl-5 space-y-2 text-sm list-disc">
                    {bi.actionable_recommendations.map((r, idx) => (
                      <li
                        key={idx}
                        className="leading-relaxed text-gray-800 dark:text-gray-100"
                        dangerouslySetInnerHTML={{ __html: highlightMetrics(r) }}
                      />
                    ))}
                  </ul>
                </div>
              )}
          </div>
        );
      },
    });
  }

  //  Visualization 
  if (hasCharts) {
    tabs.push({
      id: "visualization",
      label: "Visualization",
      render: () => (
        <div>
          {/* Chart first */}
          <div className="w-[290px] md:w-full">
            {message.charts.map((_, index) => (
              <div key={index} className="w-full">
                {renderChart(index)}
              </div>
            ))}
          </div>
          
          {/* Explanation below */}
          {chartExplanation && (
            <div className="p-3 mt-3 text-xs italic text-gray-700 border border-blue-200 rounded-lg dark:text-gray-300 bg-blue-50/60 dark:bg-blue-900/20 dark:border-blue-700">
              {chartExplanation}
            </div>
          )}
        </div>
      ),
    });
  }

  // Initial tab selection (data-first)
  const initialIndex = tabs.findIndex((t) => t.id === "data-table");
  return { tabs, initialIndex: initialIndex >= 0 ? initialIndex : 0 };
};


const MessageBubble = ({ message, handleSendMessage }) => {
  const isUser = message.type === "user";
  const isBot = message.type === "bot";

  const { darkMode, uiMode } = useSettingsStore(); // NEW: add uiMode

  //  NEW: Track active metric tab for multi-metric charts
  const [activeMetricIndex, setActiveMetricIndex] = React.useState(0);

  const renderChart = (chartIndex) => {
    if (!message.charts) return null;

    let chartData = message.charts[chartIndex || 0];
    if (!chartData) return null;

    const chartType = chartData.type || "line";
    let config = extractChartConfig(chartData);
    let rawData = extractChartData(chartData);

    //  UNIVERSAL NIVO → APEXCHARTS ADAPTER
    let apexSeries = [];
    let categories = [];
    let seriesMetadata = []; // For tabs

    //  NIVO PIE/DONUT → APEX PIE/DONUT 
    if (
      chartType === "pie" ||
      chartType === "donut" ||
      chartType === "radialBar"
    ) {
      if (Array.isArray(rawData) && rawData.length > 0) {
        apexSeries = rawData.map((item) => item.value || 0);
        categories = rawData.map((item) => item.label || item.id || "Unknown");
      }
    }

    //  NIVO BAR/LINE/AREA → APEX BAR/LINE/AREA 
    else if (
      chartType === "bar" ||
      chartType === "line" ||
      chartType === "area"
    ) {
      if (Array.isArray(rawData) && rawData.length > 0) {
        // Format 1: Multi-metric object array [{depot_name: "X", sales: 100, qty: 50}, ...]
        if (
          typeof rawData[0] === "object" &&
          !rawData[0].data &&
          !rawData[0].x
        ) {
          const indexKey = config.indexBy || Object.keys(rawData[0])[0];
          categories = rawData.map((item) => item[indexKey]);

          const metricKeys =
            config.keys ||
            Object.keys(rawData[0]).filter((k) => k !== indexKey);

          // Build series for each metric (for tabs)
          seriesMetadata = metricKeys.map((key) => ({
            name: key
              .replace(/_/g, " ")
              .replace(/\b\w/g, (l) => l.toUpperCase()),
            key: key,
            data: rawData.map((item) => item[key] || 0),
          }));
        }

        // Format 2: Nivo line format [{id: "series1", data: [{x: 1, y: 10}]}, ...]
        else if (rawData[0].data && Array.isArray(rawData[0].data)) {
          apexSeries = rawData.map((serie) => ({
            name: serie.id || serie.name || "Series",
            data: serie.data.map((point) => point.y || point.value || 0),
          }));

          if (rawData[0].data.length > 0) {
            categories = rawData[0].data.map(
              (point) => point.x || point.label || ""
            );
          }
        }

        // Format 3: Simple x/y array [{x: "A", y: 10}, ...]
        else if (rawData[0].x !== undefined || rawData[0].label !== undefined) {
          categories = rawData.map(
            (item) => item.x || item.label || item.name || ""
          );
          apexSeries = [
            {
              name: chartData.title || "Series",
              data: rawData.map((item) => item.y || item.value || 0),
            },
          ];
        }

        // Format 4: Just values [10, 20, 30, ...]
        else if (typeof rawData[0] === "number") {
          apexSeries = [
            {
              name: chartData.title || "Series",
              data: rawData,
            },
          ];
          categories = rawData.map((_, i) => `Point ${i + 1}`);
        }
      }
    }

    //  DETERMINE IF MULTI-METRIC 
    const isMultiMetric = seriesMetadata.length > 1;

    //  BUILD APEX CONFIG 
    const isPieChart = chartType === "pie" || chartType === "donut" || chartType === "radialBar";
    const buildApexConfig = (metricName = "", yAxisTitle = "") => ({

      chart: {
        type: chartType,
        height: 350,
        width: "100%",
        toolbar: {
          show: true,
          tools: {
            download: true,
            zoom: false,
            zoomin: false,
            zoomout: false,
            pan: false,
          },
        },
        animations: {
          enabled: true,
        },
        background: darkMode ? "#1f2937" : "#ffffff",
      },
      theme: {
        mode: darkMode ? "dark" : "light",
      },
      colors: ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"],
      dataLabels: {
        enabled: false,
      },
      stroke: {
        curve: "smooth",
        width: 2,
      },
      grid: {
        borderColor: darkMode ? "#374151" : "#e5e7eb",
      },
      tooltip: {
        theme: darkMode ? "dark" : "light",
        y: {
          formatter: function (value) {
            if (value === null || value === undefined) return "";
            return Number(value).toLocaleString(undefined, {
              minimumFractionDigits: 0,
              maximumFractionDigits: 2,
            });
          },
        },
      },

      xaxis: {
        categories: categories,
        labels: {
          formatter: function (value) {
            // NEW: Format dates for better readability
            if (!value) return "";

            const strValue = String(value);

            // Pattern 1: ISO timestamp (2025-01-01T00:00:00+00:00)
            const isoMatch = strValue.match(/^(\d{4})-(\d{2})-(\d{2})/);
            if (isoMatch) {
              const [_, year, month, day] = isoMatch;
              const monthNames = [
                "Jan",
                "Feb",
                "Mar",
                "Apr",
                "May",
                "Jun",
                "Jul",
                "Aug",
                "Sep",
                "Oct",
                "Nov",
                "Dec",
              ];
              const m = parseInt(month);

              if (m >= 1 && m <= 12) {
                // If day is 01, show only Month + Year
                if (parseInt(day) === 1) {
                  return `${monthNames[m - 1]} ${year}`;
                }
                // Otherwise show Month Day, Year
                return `${monthNames[m - 1]} ${parseInt(day)}, ${year}`;
              }
            }

            // Pattern 2: Already formatted or non-date string
            return value;
          },
          rotate: categories.length > 10 ? -45 : 0,
          style: {
            colors: darkMode ? "#9ca3af" : "#6b7280",
            fontSize: "11px",
          },
        },
        title: {
          text: chartData.xAxisTitle || "",
          style: {
            color: darkMode ? "#9ca3af" : "#6b7280",
          },
        },
      },

      yaxis: {
        title: {
          text: yAxisTitle || metricName || chartData.yAxisTitle || "",
          style: {
            color: darkMode ? "#9ca3af" : "#6b7280",
          },
        },
        labels: {
          formatter: function (value) {
            if (value === null || value === undefined) return "";
            if (Math.abs(value) >= 1000000000) {
              return (value / 1000000000).toFixed(2) + "B";
            } else if (Math.abs(value) >= 1000000) {
              return (value / 1000000).toFixed(2) + "M";
            } else if (Math.abs(value) >= 1000) {
              return (value / 1000).toFixed(2) + "K";
            } else {
              return Number(value).toLocaleString(undefined, {
                minimumFractionDigits: 0,
                maximumFractionDigits: 2,
              });
            }
          },
          style: {
            colors: darkMode ? "#9ca3af" : "#6b7280",
          },
        },
      },
      title: {
        text: chartData.title || "",
        align: "left",
        style: {
          fontSize: "14px",
          fontWeight: "bold",
          color: darkMode ? "#f3f4f6" : "#111827",
        },
      },


legend: {
  show: isPieChart,  // CHANGED: Show ONLY for pie/donut charts
  position: "bottom",
  horizontalAlign: "center",
  fontSize: "12px",
  fontFamily: "inherit",
  fontWeight: 500,
  offsetY: 10,
  markers: {
    width: 10,
    height: 10,
    radius: 2,
  },
  itemMargin: {
    horizontal: 12,
    vertical: 8,
  },
  labels: {
    colors: darkMode ? "#9ca3af" : "#6b7280",
    useSeriesColors: false,
  },
  // ADDED: Show percentages in legend
  formatter: function(seriesName, opts) {
    if (isPieChart && opts.w.globals.series[opts.seriesIndex]) {
      const value = opts.w.globals.series[opts.seriesIndex];
      const total = opts.w.globals.series.reduce((a, b) => a + b, 0);
      const percentage = ((value / total) * 100).toFixed(1);
      return `${seriesName}: ${percentage}%`;
    }
    return seriesName;
  },
},


      labels:
        chartType === "pie" || chartType === "donut" ? categories : undefined,
    });

    //  RENDER MULTI-METRIC WITH TABS 
    if (isMultiMetric) {
      const tabStateKey = `chart-${chartIndex}-tab`;

      return (
        <MultiMetricChart
          seriesMetadata={seriesMetadata}
          categories={categories} //  NEW: Pass categories
          chartType={chartType}
          chartTitle={chartData.title || ""} //  NEW: Pass title
          xAxisTitle={chartData.xAxisTitle || ""} //  NEW: Pass x-axis title
          darkMode={darkMode}
          tabStateKey={tabStateKey}
        />
      );
    }

    //  RENDER SINGLE-METRIC CHART 
    const singleMetricConfig = buildApexConfig();

    return (
      <div className="w-full p-3 mt-4 overflow-hidden bg-white border border-gray-200 shadow-sm rounded-xl dark:bg-gray-800 dark:border-gray-700">
        <Chart
          options={singleMetricConfig}
          series={apexSeries}
          type={chartType}
          height={350}
          width="100%"
        />
      </div>
    );
  };

  //  FIXED: Multi-metric chart component with proper data passing
  const MultiMetricChart = ({
    seriesMetadata,
    categories, //  NEW: Receive categories
    chartType,
    chartTitle, //  NEW: Receive chart title
    xAxisTitle, //  NEW: Receive x-axis title
    darkMode,
    tabStateKey,
  }) => {
    const [activeMetricIndex, setActiveMetricIndex] = React.useState(0);

    const activeMetric = seriesMetadata[activeMetricIndex] || seriesMetadata[0];

    //  Build ApexCharts config with proper data
    const apexConfig = {
      chart: {
        type: chartType,
        height: 350,
        width: "100%",
        toolbar: {
          show: true,
          tools: {
            download: true,
            zoom: false,
            zoomin: false,
            zoomout: false,
            pan: false,
          },
        },
        animations: {
          enabled: true,
        },
        background: darkMode ? "#1f2937" : "#ffffff",
      },
      theme: {
        mode: darkMode ? "dark" : "light",
      },
      colors: ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"],
      dataLabels: {
        enabled: false,
      },
      stroke: {
        curve: "smooth",
        width: 2,
      },
      grid: {
        borderColor: darkMode ? "#374151" : "#e5e7eb",
      },
      tooltip: {
        theme: darkMode ? "dark" : "light",
        y: {
          formatter: function (value) {
            if (value === null || value === undefined) return "";
            return Number(value).toLocaleString(undefined, {
              minimumFractionDigits: 0,
              maximumFractionDigits: 2,
            });
          },
        },
      },
      xaxis: {
        categories: categories || [], //  FIX: Use passed categories
        labels: {
          rotate: (categories?.length || 0) > 10 ? -45 : 0,
          style: {
            colors: darkMode ? "#9ca3af" : "#6b7280",
            fontSize: "11px",
          },
        },
        title: {
          text: xAxisTitle || "",
          style: {
            color: darkMode ? "#9ca3af" : "#6b7280",
          },
        },
      },
      yaxis: {
        title: {
          text: activeMetric.name, //  Dynamic Y-axis title per metric
          style: {
            color: darkMode ? "#9ca3af" : "#6b7280",
          },
        },
        labels: {
          formatter: function (value) {
            if (value === null || value === undefined) return "";
            if (Math.abs(value) >= 1000000000) {
              return (value / 1000000000).toFixed(2) + "B";
            } else if (Math.abs(value) >= 1000000) {
              return (value / 1000000).toFixed(2) + "M";
            } else if (Math.abs(value) >= 1000) {
              return (value / 1000).toFixed(2) + "K";
            } else {
              return Number(value).toLocaleString(undefined, {
                minimumFractionDigits: 0,
                maximumFractionDigits: 2,
              });
            }
          },
          style: {
            colors: darkMode ? "#9ca3af" : "#6b7280",
          },
        },
      },
      title: {
        text: chartTitle || "",
        align: "left",
        style: {
          fontSize: "14px",
          fontWeight: "bold",
          color: darkMode ? "#f3f4f6" : "#111827",
        },
      },
      legend: {
        show: false, // Tabs replace legend
      },
    };

    //  Prepare series data for ApexCharts
    const series = [
      {
        name: activeMetric.name,
        data: activeMetric.data || [],
      },
    ];

    return (
      <div className="w-full mt-4 overflow-hidden bg-white border border-gray-200 shadow-sm rounded-xl dark:bg-gray-800 dark:border-gray-700">
        {/* Tabs */}
        <div className="flex gap-1 p-2 overflow-x-auto border-b border-gray-200 dark:border-gray-700">
          {seriesMetadata.map((metric, idx) => (
            <button
              key={idx}
              onClick={() => {
                setActiveMetricIndex(idx);
              }}
              className={`
              px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-colors
              ${
                activeMetricIndex === idx
                  ? "bg-blue-500 text-white shadow-sm"
                  : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
              }
            `}
              title={`View ${metric.name} chart with optimized scale`}
            >
              {metric.name}
            </button>
          ))}
        </div>

        {/* Chart */}
        <div className="p-3">
          <Chart
            options={apexConfig}
            series={series}
            type={chartType}
            height={350}
            width="100%"
          />
        </div>
      </div>
    );
  };

  // NEW: Extract Tab UI rendering logic
  const renderTabLayout = () => {
    const { main, chartExplanation, followUp } = parseMessageContent(
      message.content
    );

    let cleanMain = stripKeyObservations(main);
    if (message.structured_output?.data_table?.markdown_table) {
      cleanMain = stripMarkdownTables(cleanMain);
    }

    const hasTable = !!message.structured_output?.data_table?.markdown_table;
    const hasPerf = !!message.structured_output?.performance_summary;
    const hasBiz = !!message.structured_output?.business_insights;
    const hasCharts =
      Array.isArray(message.charts) && message.charts.length > 0;
    const hasStructuredSections = hasTable || hasPerf || hasBiz || hasCharts;

    const renderStructuredOrMain = () => {
      if (!hasStructuredSections) {
        return (
          <div className="prose-sm prose max-w-none">
            <MdComponent content={cleanMain} />
          </div>
        );
      }

      const { tabs, initialIndex } = buildTabs({
        message,
        darkMode,
        MdComponent,
        renderChart,
        chartExplanation,
      });

      if (tabs.length === 0) {
        return (
          <div className="prose-sm prose max-w-none">
            <MdComponent content={cleanMain} />
          </div>
        );
      }

      return <Tabs tabs={tabs} initialIndex={initialIndex} />;
    };

    return renderStructuredOrMain();
  };

  // NEW: Extract Collapsible UI rendering logic
  const renderCollapsibleLayout = () => {
    const { main, chartExplanation, followUp } = parseMessageContent(
      message.content
    );

    let cleanMain = stripKeyObservations(main);
    if (message.structured_output?.data_table?.markdown_table) {
      cleanMain = stripMarkdownTables(cleanMain);
    }

    const hasTable = !!message.structured_output?.data_table?.markdown_table;
    const hasStructuredSections =
      hasTable ||
      !!message.structured_output?.performance_summary ||
      !!message.structured_output?.business_insights ||
      !!message.charts?.length;

    return (
      <>
        {hasTable && (
          <>
            {/* Data Table */}
            {message.structured_output?.data_table?.markdown_table && (
              <div className="mt-3 overflow-hidden border border-gray-200 rounded-lg dark:border-gray-700">
                <div className="flex items-center justify-between px-4 py-2 border-b border-gray-200 bg-gray-50 dark:bg-gray-800 dark:border-gray-700">
                  <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                    📊 Data Table
                  </h3>
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    {message.structured_output.data_table.row_count} rows
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <div className="copilot-table-wrapper">
                    <MdComponent
                      content={
                        message.structured_output.data_table.markdown_table
                      }
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Quick Insights - NOW COLLAPSIBLE */}
            {(message.structured_output?.performance_summary?.key_metrics ||
              message.structured_output?.business_insights?.key_findings) && (
              <details className="mt-4 group">
                <summary className="flex items-center justify-between px-4 py-2.5 text-sm font-semibold text-white transition-colors border rounded-lg cursor-pointer select-none bg-amber-500 dark:bg-amber-600 border-amber-500 hover:bg-amber-600 dark:hover:bg-amber-700">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">🔍</span>
                    <span>Quick Insights</span>
                  </div>
                  <span className="text-xs text-white transition-transform group-open:rotate-90">
                    ▶
                  </span>
                </summary>
                <div className="p-4 mt-1 bg-white border rounded-lg dark:bg-gray-900 border-amber-200 dark:border-amber-700">
                  <ul className="space-y-2.5 text-sm text-gray-800 dark:text-gray-100">
                    {message.structured_output?.performance_summary?.key_metrics
                      ?.slice(0, 3)
                      .map((m, idx) => (
                        <li
                          key={`metric-${idx}`}
                          className="flex items-start gap-2.5 leading-relaxed"
                        >
                          <span className="text-amber-600 dark:text-amber-400 mt-0.5 text-base font-semibold">
                            ●
                          </span>
                          <span
                            dangerouslySetInnerHTML={{
                              __html: highlightMetrics(m),
                            }}
                          />
                        </li>
                      ))}
                    {message.structured_output?.business_insights?.key_findings
                      ?.slice(0, 2)
                      .map((f, idx) => (
                        <li
                          key={`finding-${idx}`}
                          className="flex items-start gap-2.5 leading-relaxed"
                        >
                          <span className="text-blue-600 dark:text-blue-400 mt-0.5 text-base font-semibold">
                            ●
                          </span>
                          <span
                            dangerouslySetInnerHTML={{
                              __html: highlightMetrics(f),
                            }}
                          />
                        </li>
                      ))}
                    {message.structured_output?.business_insights?.actionable_recommendations
                      ?.slice(0, 1)
                      .map((r, idx) => (
                        <li
                          key={`rec-${idx}`}
                          className="flex items-start gap-2.5 pt-3 mt-3 border-t-2 border-amber-200 dark:border-amber-700 leading-relaxed"
                        >
                          <span className="mt-0.5 text-base">💡</span>
                          <span
                            className="font-semibold text-amber-900 dark:text-amber-100"
                            dangerouslySetInnerHTML={{
                              __html: highlightMetrics(r),
                            }}
                          />
                        </li>
                      ))}
                  </ul>
                </div>
              </details>
            )}
          </>
        )}

        {/* Plain text if no structured sections */}
        {!hasStructuredSections && cleanMain && (
          <div className="prose-sm prose max-w-none">
            <MdComponent content={cleanMain} />
          </div>
        )}

          {/* Key Metrics - Collapsible */}
          {message.structured_output?.performance_summary && (
            <details className="mt-3 group">
              <summary className="flex items-center justify-between px-3 py-2 text-sm font-semibold text-white transition-colors bg-purple-500 border border-purple-500 rounded-lg cursor-pointer select-none dark:bg-purple-600 hover:bg-purple-600 dark:hover:bg-purple-700">
                <span>Key Metrics</span>


              <span className="text-xs text-white transition-transform group-open:rotate-90">
                ▶
              </span>
            </summary>


                         <div className="p-4 mt-1 bg-white border border-purple-200 rounded-lg dark:bg-gray-900 dark:border-purple-700">
                {/* REMOVED: Executive summary - showing ONLY key metrics */}
                {Array.isArray(
                  message.structured_output.performance_summary.key_metrics
                ) && (
                  <div>
                    <ul className="pl-5 space-y-2 list-disc">
                      {message.structured_output.performance_summary.key_metrics.map(
                        (m, idx) => (
                          <li
                            key={idx}
                            className="text-sm leading-relaxed text-gray-800 dark:text-gray-100"
                            dangerouslySetInnerHTML={{
                              __html: highlightMetrics(m),
                            }}
                          />
                        )
                      )}
                    </ul>
                  </div>
                )}
              </div>



          </details>
        )}

        {/* Business Insights - Collapsible */}
        {message.structured_output?.business_insights && (
          <details className="mt-3 group">
            <summary className="flex items-center justify-between px-3 py-2 text-sm font-semibold text-white transition-colors border rounded-lg cursor-pointer select-none bg-emerald-500 dark:bg-emerald-600 border-emerald-500 dark:border-emerald-600 hover:bg-emerald-600 dark:hover:bg-emerald-700">
              <span>💡 Business Insights & Recommendations</span>
              <span className="text-xs text-white transition-transform group-open:rotate-90">
                ▶
              </span>
            </summary>
            <div className="p-4 mt-1 bg-white border rounded-lg dark:bg-gray-900 border-emerald-200 dark:border-emerald-700">
              {Array.isArray(
                message.structured_output.business_insights.key_findings
              ) && (
                <div className="mb-3">
                  <p className="section-subhead">Key findings</p>
                  <ul className="pl-5 space-y-2 list-disc">
                    {message.structured_output.business_insights.key_findings.map(
                      (f, idx) => (
                        <li
                          key={idx}
                          className="text-sm leading-relaxed text-gray-800 dark:text-gray-100"
                          dangerouslySetInnerHTML={{
                            __html: highlightMetrics(f),
                          }}
                        />
                      )
                    )}
                  </ul>
                </div>
              )}
              {Array.isArray(
                message.structured_output.business_insights
                  .actionable_recommendations
              ) && (
                <div className="mt-3">
                  <p className="section-subhead">Actionable recommendations</p>
                  <ul className="pl-5 space-y-2 list-disc">
                    {message.structured_output.business_insights.actionable_recommendations.map(
                      (r, idx) => (
                        <li
                          key={idx}
                          className="text-sm leading-relaxed text-gray-800 dark:text-gray-100"
                          dangerouslySetInnerHTML={{
                            __html: highlightMetrics(r),
                          }}
                        />
                      )
                    )}
                  </ul>
                </div>
              )}
            </div>
          </details>
        )}

{/* Visualization - Collapsible */}
{Array.isArray(message.charts) && message.charts.length > 0 && (
  <details className="mt-3 group">
    <summary className="flex items-center justify-between px-3 py-2 text-sm font-semibold text-white transition-colors bg-orange-500 border border-orange-500 rounded-lg cursor-pointer select-none dark:bg-orange-600 hover:bg-orange-600 dark:hover:bg-orange-700">
      <span>Visualization</span>
      <span className="text-xs text-white transition-transform group-open:rotate-90">▼</span>
    </summary>
    
    <div className="mt-1 bg-white dark:bg-gray-900">
      {/*  CHART FIRST */}
      <div className="w-[290px] md:w-full">
        {message.charts.map((_, index) => (
          <div key={index} className="w-full">
            {renderChart(index)}
          </div>
        ))}
      </div>
      
      {/*  EXPLANATION BELOW (if exists) */}
      {chartExplanation && (
        <div className="p-3 mt-2 text-xs italic text-gray-700 border border-blue-200 rounded-lg dark:text-gray-300 bg-blue-50/60 dark:bg-blue-900/20 dark:border-blue-700">
          {chartExplanation}
        </div>
      )}
    </div>
  </details>
)}



      </>
    );
  };

  return (

    
    <div
      className={`flex ${
        isUser ? "justify-end" : "justify-start"
      } mb-4 mr-2 sm:mr-0`}
    >
      <div
        className={`flex ${
          isUser ? "flex-row-reverse" : "flex-row"
        } max-w-full sm:max-w-none`}
      >


        {/* Avatar - only for bot */}
        {!isUser && (
          <div className="mr-3 shrink-0">
            <div className="flex items-center justify-center w-8 h-8 overflow-hidden bg-white border border-gray-200 rounded-full dark:bg-gray-800 dark:border-gray-600">
              <img
                src={PhAILogo}
                alt="PhAI"
                className="object-contain w-7 h-7"
              />
            </div>
          </div>
        )}

        {/* Message Content */}
        <div
          className={`flex flex-1 flex-col max-w-full ${
            isUser ? "items-end" : "items-start"
          }`}
        >
          <div
            className={`px-4 rounded-2xl max-w-full ${
              // NEW: removed py-3, will add conditionally
              isUser
                ? "py-2.5 bg-gray-50 text-gray-900 border border-gray-200 rounded-br-md shadow-sm" // NEW: py-2.5 for tighter user bubble
                : "py-3 bg-white text-gray-800 dark:bg-gray-900/60 dark:text-gray-100 rounded-bl-md shadow-sm border border-gray-200 dark:border-gray-700" // NEW: keep py-3 for bot
            }`}
          >


            <div
              className={`message-bubble-content wrap-break-word ${
                // NEW: conditional wrapper classes
                isUser
                  ? "[&>*:last-child]:mb-0 w-fit max-w-[290px] md:max-w-full" // NEW: remove last child margin + fit-to-text for user
                  : "md:w-full md:max-w-full max-w-[290px]" // NEW: keep existing bot behavior
              }`}
            >
              {/* USER: Plain text only (no markdown) */}
              {isUser && message.content ? (
                <p className="m-0 text-[15px] leading-relaxed text-gray-900 dark:text-gray-100">
                  {message.content}
                </p>
              ) : null}
              
              {/* BOT: Full markdown with conditional UI mode */}
              {isBot && message.content ? (
                <div
                  key={uiMode}
                  className="animate-fadeIn"
                  style={{
                    animation: "fadeIn 0.3s ease-in-out",
                  }}
                >
                  {uiMode === "tab"
                    ? renderTabLayout()
                    : renderCollapsibleLayout()}
                </div>
              ) : null}
            </div>

            



          </div>

          {/* {message.analysis_metadata && (
            <div className="mt-2 px-1 text-[11px] text-gray-500 dark:text-gray-400">
              <span>
                {message.analysis_metadata.disclaimer ||
                  "This analysis was generated by AI and should be verified for critical decisions."}
              </span>
              {message.analysis_metadata.data_timeframe && (
                <span>
                  {" "}
                  · Period: {message.analysis_metadata.data_timeframe}
                </span>
              )}
              {typeof message.analysis_metadata.record_count === "number" && (
                <span> · {message.analysis_metadata.record_count} records</span>
              )}
            </div>
          )} */}

  
            
         
            
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;
