import "@/assets/css/report_management/commonsearchpanel.css";
import { DateTimePicker } from "@/components/shared/DateTimePicker";
import { Label } from "@radix-ui/react-dropdown-menu";
import { format } from "date-fns";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

type QuickDateRange =
  | "yesterday"
  | "today"
  | "lastWeek"
  | "thisWeek"
  | "lastMonth"
  | "thisMonth"
  | null;

interface CommonSearchPanelProps {
  children?: React.ReactNode;
  onSearch: (
    startDate: string,
    endDate: string,
    commonPage?: number | undefined,
    commonPageSize?: number | undefined
  ) => void;
  onExport?: (startDate: string, endDate: string) => void;
  initialRange?: Exclude<QuickDateRange, null>;
  includeTime?: boolean;
  initFlg: boolean;
  commonPage?: number | undefined;
  commonPageSize?: number | undefined;
  changeAccount?: string;
  showButton?: boolean;
}

const formatForOutput = (date: Date | null, includeTime: boolean): string => {
  if (!date || isNaN(date.getTime())) return "";
  if (includeTime) {
    return format(date, "yyyy-MM-dd HH:mm:ss");
  }
  return format(date, "yyyy-MM-dd");
};

const CommonSearchPanel: React.FC<CommonSearchPanelProps> = ({
  children,
  onSearch,
  onExport,
  initialRange = "today",
  includeTime = true,
  initFlg = false,
  commonPage = 0,
  commonPageSize = 0,
  changeAccount = "",
  showButton = true,
}) => {
  const { t, i18n } = useTranslation();
  const isEn = i18n.language === "en";
  const [activeRangeButton, setActiveRangeButton] =
    useState<QuickDateRange>(initialRange);

  const setStartOfCustomDay = useCallback((d: Date): Date => {
    const newDate = new Date(d);
    newDate.setHours(7, 0, 0, 0);
    return newDate;
  }, []);

  const setEndOfCustomDay = useCallback((d: Date): Date => {
    const newDate = new Date(d);
    newDate.setDate(newDate.getDate() + 1);
    newDate.setHours(6, 59, 59, 999);
    return newDate;
  }, []);

  const getInitialDates = useCallback(() => {
    const now = new Date();
    let initialStart = new Date(now);
    let initialEnd = new Date(now);

    if (includeTime) {
      initialStart = setStartOfCustomDay(initialStart);
      initialEnd = setEndOfCustomDay(initialEnd);
    } else {
      initialStart.setHours(0, 0, 0, 0);
      initialEnd.setHours(0, 0, 0, 0);
    }
    return { initialStart, initialEnd };
  }, [includeTime, setStartOfCustomDay, setEndOfCustomDay]);

  const [startDateObj, setStartDateObj] = useState<Date | null>(
    () => getInitialDates().initialStart
  );
  const [endDateObj, setEndDateObj] = useState<Date | null>(
    () => getInitialDates().initialEnd
  );

  const calculateDateRange = useCallback(
    (rangeType: Exclude<QuickDateRange, null>) => {
      const now = new Date();
      let start = new Date(now);
      let end = new Date(now);

      if (!includeTime) {
        start.setHours(0, 0, 0, 0);
        end.setHours(0, 0, 0, 0);
      }

      switch (rangeType) {
        case "yesterday": {
          start.setDate(now.getDate() - 1);
          end.setDate(now.getDate() - 1);
          if (includeTime) {
            start = setStartOfCustomDay(start);
            end = setEndOfCustomDay(end);
          } else {
            end.setDate(end.getDate() + 1);
          }
          break;
        }
        case "today": {
          if (includeTime) {
            start = setStartOfCustomDay(start);
            end = setEndOfCustomDay(end);
          } else {
            start.setHours(0, 0, 0, 0);
            end.setDate(now.getDate() + 1);
            end.setHours(0, 0, 0, 0);
          }
          break;
        }
        case "thisWeek": {
          const dayOfWeek = now.getDay();
          const diffToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
          start.setDate(now.getDate() - diffToMonday);

          if (includeTime) {
            start = setStartOfCustomDay(start);
            const endOfWeek = new Date(start);
            endOfWeek.setDate(start.getDate() + 6);
            end = setEndOfCustomDay(endOfWeek);
          } else {
            start.setHours(0, 0, 0, 0);
            end.setDate(start.getDate() + 7);
            end.setHours(0, 0, 0, 0);
          }
          break;
        }
        case "lastWeek": {
          const dayOfWeek = now.getDay();
          const diffToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
          start.setDate(now.getDate() - diffToMonday - 7);

          if (includeTime) {
            start = setStartOfCustomDay(start);
            const endOfLastWeek = new Date(start);
            endOfLastWeek.setDate(start.getDate() + 6);
            end = setEndOfCustomDay(endOfLastWeek);
          } else {
            start.setHours(0, 0, 0, 0);
            end.setDate(start.getDate() + 7);
            end.setHours(0, 0, 0, 0);
          }
          break;
        }
        case "thisMonth": {
          start.setDate(1);
          if (includeTime) {
            start = setStartOfCustomDay(start);
            const endOfMonth = new Date(
              now.getFullYear(),
              now.getMonth() + 1,
              0
            );
            end = setEndOfCustomDay(endOfMonth);
          } else {
            start.setHours(0, 0, 0, 0);
            end = new Date(now.getFullYear(), now.getMonth() + 1, 1);
            end.setHours(0, 0, 0, 0);
          }
          break;
        }
        case "lastMonth": {
          start.setMonth(now.getMonth() - 1);
          start.setDate(1);

          if (includeTime) {
            start = setStartOfCustomDay(start);
            const endOfLastMonth = new Date(
              now.getFullYear(),
              now.getMonth(),
              0
            );
            end = setEndOfCustomDay(endOfLastMonth);
          } else {
            start.setHours(0, 0, 0, 0);
            end = new Date(now.getFullYear(), now.getMonth(), 1);
            end.setHours(0, 0, 0, 0);
          }
          break;
        }
        default: {
          if (includeTime) {
            start = setStartOfCustomDay(start);
            end = setEndOfCustomDay(end);
          } else {
            start.setHours(0, 0, 0, 0);
            end.setHours(0, 0, 0, 0);
          }
          break;
        }
      }

      setStartDateObj(start);
      setEndDateObj(end);
      setActiveRangeButton(rangeType);
    },
    [includeTime, setStartOfCustomDay, setEndOfCustomDay]
  );

  useEffect(() => {
    if (initialRange) {
      calculateDateRange(initialRange);
    }
  }, [initialRange, includeTime, calculateDateRange]);

  const didFetch = useRef(false);
  useEffect(() => {
    if (!didFetch.current) {
      if (startDateObj && endDateObj && initFlg) {
        handleAction(onSearch);
      }
      didFetch.current = true;
    }
  }, []);
  useEffect(() => {
    if (startDateObj && endDateObj && changeAccount != "") {
      handleAction(onSearch);
    }
  }, [changeAccount]);

  const handleQuickClick = (rangeType: Exclude<QuickDateRange, null>) => {
    calculateDateRange(rangeType);
  };

  const handleAction = (
    actionFn: (s: string, e: string, p: number, l: number) => void
  ) => {
    const finalStartStr = formatForOutput(startDateObj, includeTime);
    const finalEndStr = formatForOutput(endDateObj, includeTime);
    actionFn(finalStartStr, finalEndStr, commonPage, commonPageSize);
  };

  const renderQuickButton = (
    label: string,
    rangeType: Exclude<QuickDateRange, null>
  ) => (
    <button
      type="button"
      className={`quick-btn ${activeRangeButton === rangeType ? "active" : ""}`}
      onClick={() => handleQuickClick(rangeType)}
    >
      {label}
    </button>
  );

  return (
    <div className="common-search-panel">
      {showButton && (
        <div className="date-quick-select-row">
          {renderQuickButton(t("common_search_yesterday"), "yesterday")}
          {renderQuickButton(t("common_search_today"), "today")}
          {renderQuickButton(t("common_search_last_week"), "lastWeek")}
          {renderQuickButton(t("common_search_this_week"), "thisWeek")}
          {renderQuickButton(t("common_search_last_month"), "lastMonth")}
          {renderQuickButton(t("common_search_this_month"), "thisMonth")}
        </div>
      )}

      <div className="date-input-row flex items-center justify-start">
        {!showButton && (
          <Label
            className={
              isEn
                ? "mr-2 w-26 whitespace-nowrap"
                : "mr-2 w-18 whitespace-nowrap"
            }
          >
            {t("common_search_created_at")}
          </Label>
        )}
        <DateTimePicker
          value={startDateObj || undefined}
          onChange={(date) => {
            setStartDateObj(date);
            setActiveRangeButton(null);
          }}
          includeTime={includeTime}
          dateLabel={""}
          timeLabel={""}
          className=""
          /* disableDate={(d) => {
            const tomorrow = new Date();
            if (endDateObj) {
              tomorrow.setDate(endDateObj.getDate() + 1);
              tomorrow.setHours(0, 0, 0, 0);
              return d >= tomorrow;
            } else {
              return false;
            }
          }} */
        />
        <span className="date-separator text-sm">~</span>
        <DateTimePicker
          value={endDateObj || undefined}
          onChange={(date) => {
            setEndDateObj(date);
            setActiveRangeButton(null);
          }}
          includeTime={includeTime}
          dateLabel={""}
          timeLabel={""}
          className=""
        />
      </div>

      <div className="action-buttons-row">
        {children}
        <div className="flex flex-row items-center gap-2">
          <button
            type="button"
            className="action-btn search-btn"
            onClick={() => {
              commonPage = 1;
              handleAction(onSearch);
            }}
          >
            {t("common_search")}
          </button>
          {onExport && (
            <button
              type="button"
              className="action-btn export-btn"
              onClick={() => handleAction(onExport)}
            >
              {t("common_export")}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default CommonSearchPanel;
