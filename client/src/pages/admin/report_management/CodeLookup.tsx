import XLSX from "xlsx-js-style";
import { getCodeLookUps } from "@/api/admin/bet-result";
import { getDesks } from "@/api/admin/desk";
import { getGames } from "@/api/admin/game";
import "@/assets/css/report_management/codelookup.css";
import BasePagination from "@/components/shared/BasePagination";
import CommonSearchPanel from "@/components/shared/CommonSearchPanel";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import DataTable from "@/components/shared/DataTable";
import InputField from "@/components/shared/InputField";
import SelectField from "@/components/shared/SelectField";
import { useLoading } from "@/contexts/LoadingContext";
import { CodeLookups, Desk, Game, SummaryResults } from "@/types";
import { ColumnDef } from "@tanstack/react-table";
import { AxiosError } from "axios";
import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { User } from "@/types/User";
import { formatLocalDateTime } from "@/utils/DateFormat";
const CodeLookup = () => {
  const stored = localStorage.getItem("loginUser");
  const loginUser: User | null = stored ? JSON.parse(stored) : null;
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [customerAccount, setCustomerAccount] = useState("");
  const [shoeSize, setShoeSize] = useState("");
  const [numberOfMouths, setNumberOfMouths] = useState("");
  const [gameType, setGameType] = useState<string>("");
  const [deskNo, setDeskNo] = useState<string>("");
  const [cancelFlg, setCancelFlg] = useState<string>("");
  const [recalculationFlg, setRecalculationFlg] = useState<string>("");
  const [settlementFlg, setSettlementFlg] = useState<string>("");
  const [games, setGames] = useState<Game[]>([]);
  const [desks, setDesks] = useState<Desk[]>([]);
  const [codeLookups, setCodeLookUps] = useState<CodeLookups[]>([]);
  const [summaryResults, setSummaryResults] = useState<SummaryResults[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [errorDialogOpen, setErrorDialogOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [prohibited, setProhibited] = useState(false);
  const [illegal, setIllegal] = useState(false);
  const { setIsLoading } = useLoading();
  const didFetch = useRef(false);
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const isEn = i18n.language === "en";
  const dynamicLabelWidth = isEn ? "md:w-20" : "md:w-15";
  const cancels = [
    { id: 0, name: t("cl_not_cancelled") },
    { id: 1, name: t("cl_cancelled") },
  ];
  const recalculations = [
    { id: 0, name: t("cl_not_recalculated") },
    { id: 1, name: t("cl_recalculated") },
  ];
  const settlements = [
    { id: 0, name: t("cl_unsettled") },
    { id: 1, name: t("cl_settled") },
  ];
  const [searchKey, setSearchKey] = useState(0);
  const handleReload = () => {
    setSearchKey((prev) => prev + 1);
  };

  useEffect(() => {
    if (!didFetch.current) {
      const fetchInit = async () => {
        try {
          const desk = await getDesks();
          const deskData: Desk[] = desk.data.desks || [];
          setDesks(deskData);
          setGameType("");
          const game = await getGames();
          const gameData: Game[] = game.data.games || [];
          setGames(gameData);
        } catch (error) {
          if (error === "prohibited") {
            setProhibited(true);
            setIsLoading(true);
            return false;
          } else {
            if (error === "illegal") {
              setIllegal(true);
              setErrorMessage(t("dialog_illegal"));
            } else if (error instanceof AxiosError) {
              setErrorMessage(error.response?.data?.message ?? String(error));
            } else {
              setErrorMessage(String(error));
            }
            setErrorDialogOpen(true);
            setIsLoading(false);
          }
        }
      };
      fetchInit();
      didFetch.current = true;
    }
  }, []);

  const handlePageChange = async (page: number) => {
    if (currentPage !== page) {
      setCurrentPage(page);
      const finalStartStr = startDate;
      const finalEndStr = endDate;
      await handleSearch(finalStartStr, finalEndStr, page, pageSize);
    }
  };

  const handleLimitChange = async (limit: number) => {
    if (limit !== pageSize) {
      setPageSize(limit);
      setCurrentPage(1);
      const finalStartStr = startDate;
      const finalEndStr = endDate;
      await handleSearch(finalStartStr, finalEndStr, 1, limit);
    }
  };

  const handleSearch = async (
    startDate: string,
    endDate: string,
    commonPage?: number | undefined,
    commonPageSize?: number | undefined,
    currentAccount?: string | undefined,
    currentShoeSize?: string | undefined,
    currentNumberOfMouths?: string | undefined,
    currentGameType?: string | undefined,
    currentDeskNo?: string | undefined,
    currentCancelFlg?: string | undefined,
    currentRecalculationFlg?: string | undefined,
    currentSettlementFlg?: string | undefined
  ) => {
    setStartDate(startDate);
    setEndDate(endDate);
    setCurrentPage(commonPage ? commonPage : 1);
    setCodeLookUps([]);
    const filters = {
      startDate,
      endDate,
      customerAccount:
        currentAccount !== undefined ? currentAccount : customerAccount,
      shoeSize: currentShoeSize !== undefined ? currentShoeSize : shoeSize,
      numberOfMouths:
        currentNumberOfMouths !== undefined
          ? currentNumberOfMouths
          : numberOfMouths,
      gameType:
        currentGameType !== undefined
          ? parseInt(currentGameType)
          : parseInt(gameType),
      deskNo:
        currentDeskNo !== undefined
          ? parseInt(currentDeskNo)
          : parseInt(deskNo),
      cancelFlg:
        currentCancelFlg !== undefined
          ? parseInt(currentCancelFlg)
          : parseInt(cancelFlg),
      recalculationFlg:
        currentRecalculationFlg !== undefined
          ? parseInt(currentRecalculationFlg)
          : parseInt(recalculationFlg),
      settlementFlg:
        currentSettlementFlg !== undefined
          ? parseInt(currentSettlementFlg)
          : parseInt(settlementFlg),
      page: commonPage,
      pageSize: commonPageSize,
    };
    try {
      setIsLoading(true);
      const result = await getCodeLookUps(filters);
      let dayDiff = 0;
      if (startDate) {
        const getAdjustedDate = (dateInput: string | Date) => {
          const d = new Date(dateInput);
          if (d.getHours() < 7) {
            d.setDate(d.getDate() - 1);
          }
          d.setHours(7, 0, 0, 0);
          return d;
        };
        const adjustedStart = getAdjustedDate(startDate);
        const adjustedNow = getAdjustedDate(new Date());

        const diffInMs = adjustedNow.getTime() - adjustedStart.getTime();
        dayDiff = Math.round(diffInMs / (1000 * 60 * 60 * 24));
      }
      setIsLoading(false);
      if (
        loginUser?.day_limit &&
        (dayDiff > loginUser?.day_limit ||
          (loginUser?.day_limit > 0 && startDate === ""))
      ) {
        setErrorMessage(
          t("common_day_error_part1") +
            loginUser?.day_limit +
            t("common_day_error_part2")
        );
        setErrorDialogOpen(true);
      } else {
        setCodeLookUps(result.data.codeLookups);
        setSummaryResults(result.data.summaryResult);
        setCurrentPage(result.data.pagination.page);
        setTotalItems(result.data.pagination.total);
      }
    } catch (error) {
      if (error === "prohibited") {
        setProhibited(true);
        setIsLoading(true);
        return false;
      } else {
        if (error === "illegal") {
          setIllegal(true);
          setErrorMessage(t("dialog_illegal"));
        } else if (error instanceof AxiosError) {
          if (error.response?.data?.message === "查无资料") {
            setErrorMessage(t("no_data"));
          } else {
            setErrorMessage(error.response?.data?.message || t("no_data"));
          }
        } else {
          setErrorMessage(String(error));
        }
        setErrorDialogOpen(true);
        setIsLoading(false);
      }
    }
  };
  const handleExport = () => {
    const summaryData = summaryResults.map((item) => ({
      [t("cl_total_bet")]: item.total_betting_amount,
      [t("cl_total_valid_bet")]: item.total_valid_amount,
      [t("cl_total_win_lose")]: item.total_win_loss_amount,
      [t("cl_total_order_count")]: item.total_rows,
      [t("cl_total_commission")]: parseFloat(
        Number(item.total_commission).toFixed(3)
      ),
    }));
    const detailHeaders = [
      t("cl_bet_id"),
      t("cl_account_name"),
      t("cl_real_name"),
      t("cl_table_number"),
      t("cl_shoe_round"),
      t("cl_type"),
      t("cl_bet_amount"),
      t("cl_valid_bet"),
      t("cl_commission"),
      t("cl_win_lose_amount"),
      t("cl_balance"),
      t("cl_result"),
      t("cl_win_lose"),
      t("cl_bet_time"),
      t("cl_payout_time"),
      t("cl_ip"),
      t("cl_settlement"),
    ];
    const detailedData =
      codeLookups.length > 0
        ? codeLookups.map((item) => ({
            [t("cl_bet_id")]: item.order_number,
            [t("cl_account_name")]: item.account_number,
            [t("cl_real_name")]: item.real_name,
            [t("cl_table_number")]: item.desk_name,
            [t("cl_shoe_round")]: item.bureau,
            [t("cl_type")]: item.bet_name,
            [t("cl_bet_amount")]: item.betting_amount,
            [t("cl_valid_bet")]: item.valid_amount || 0,
            [t("cl_commission")]: parseFloat(
              Number(item.commission).toFixed(3)
            ),
            [t("cl_win_lose_amount")]: item.win_loss_amount || 0,
            [t("cl_balance")]: item.remaining_amount,
            [t("cl_result")]: item.actual_round_results,
            [t("cl_win_lose")]: item.win_loss_result
              ? t("cl_win")
              : t("cl_lose"),
            [t("cl_bet_time")]: formatLocalDateTime(String(item.betting_time)),
            [t("cl_payout_time")]: formatLocalDateTime(
              String(item.payment_time)
            ),
            [t("cl_ip")]: item.ip_address,
            [t("cl_settlement")]: item.cancel_flg
              ? t("cl_cancelled")
              : item.bet_state
              ? t("cl_settled")
              : t("cl_unsettled"),
          }))
        : [Object.fromEntries(detailHeaders.map((h) => [h, ""]))];

    const wb = XLSX.utils.book_new();
    const wsSummary = XLSX.utils.json_to_sheet(summaryData);
    const wsDetails = XLSX.utils.json_to_sheet(detailedData);
    XLSX.utils.book_append_sheet(wb, wsSummary, t("cl_summary_sheet"));
    XLSX.utils.book_append_sheet(wb, wsDetails, t("cl_detail_sheet"));
    const fileName = `${t("code_lookup")}_${
      new Date().toISOString().split("T")[0]
    }.xlsx`;
    XLSX.writeFile(wb, fileName);
  };

  const columns: ColumnDef<CodeLookups>[] = [
    { accessorKey: "order_number", header: t("cl_bet_id") },
    { accessorKey: "account_number", header: t("cl_account_name") },
    { accessorKey: "real_name", header: t("cl_real_name") },
    { accessorKey: "desk_name", header: t("cl_table_number") },
    { accessorKey: "bureau", header: t("cl_shoe_round") },
    {
      accessorKey: "bet_name",
      header: t("cl_type"),
      cell: ({ row, getValue }) => {
        const betName = String(getValue() || "");
        const deskName = row.original.desk_name;
        if (deskName === "G20") {
          const transformed = `${betName.charAt(2)}-${betName.substring(0, 2)}`;
          return <span className="font-green">{transformed}</span>;
        }
        if (betName === "超6") {
          return <span className="font-green">超级6</span>;
        }
        return <span className="font-green">{betName}</span>;
      },
    },
    { accessorKey: "betting_amount", header: t("cl_bet_amount") },
    {
      accessorKey: "valid_amount",
      header: t("cl_valid_bet"),
      cell: ({ getValue }) => {
        const data = getValue() as number;
        return <span>{data ? data : 0}</span>;
      },
    },
    {
      accessorKey: "commission",
      header: t("cl_commission"),
      cell: ({ getValue }) => {
        const data = getValue() as number;
        return <span>{parseFloat(Number(data).toFixed(3)).toString()}</span>;
      },
    },
    {
      accessorKey: "win_loss_amount",
      header: t("cl_win_lose_amount"),
      cell: ({ getValue }) => {
        const data = getValue() as number;
        return (
          <span className={data < 0 ? "font-red" : ""}>{data ? data : 0}</span>
        );
      },
    },
    {
      accessorKey: "remaining_amount",
      header: t("cl_balance"),
      cell: ({ getValue }) => {
        const data = getValue() as number;
        return <span>{data ? data : ""}</span>;
      },
    },
    {
      accessorKey: "actual_round_results",
      header: t("cl_result"),
      cell: ({ row, getValue }) => {
        if (getValue() == null) return "";
        let rawString = String(getValue());
        const deskName = row.original.desk_name;
        if (deskName === "G20") {
          rawString = rawString.replace(/翻倍|平倍/g, "");
        }
        rawString = rawString.replace(/超6/g, "超级6");
        let items = rawString
          .split(/\s*,\s*/)
          .filter((item) => item.length > 0);
        if (deskName === "G20") {
          items = [...new Set(items)];
        }
        const formattedElements = items.map((item, index) => {
          const isLastItem = index === items.length - 1;
          const isEndOfPair = (index + 1) % 2 === 0;
          const itemText = isLastItem ? item : `${item},`;
          if (isEndOfPair && !isLastItem) {
            return (
              <React.Fragment key={index}>
                {itemText}
                <br />
              </React.Fragment>
            );
          }
          return <React.Fragment key={index}>{itemText}</React.Fragment>;
        });

        return <span className="font-red">{formattedElements}</span>;
      },
    },
    {
      accessorKey: "win_loss_result",
      header: t("cl_win_lose"),
      cell: ({ row }) => {
        const settle_flg = row.original.bet_state;
        return (
          <span className={!row.original.win_loss_result ? "font-red" : ""}>
            {!settle_flg || row.original.win_loss_result === null
              ? ""
              : row.original.win_loss_result
              ? t("cl_win")
              : t("cl_lose")}
          </span>
        );
      },
    },
    {
      accessorKey: "betting_time",
      header: t("cl_bet_time"),
      cell: ({ getValue }) => {
        const rawString = String(getValue());
        const parts = formatLocalDateTime(rawString).split(" ");
        if (parts.length < 2) {
          return <span>{rawString}</span>;
        }
        const datePart = parts[0];
        const timePart = parts[1].split(".")[0];

        return (
          <span>
            {datePart}
            <br />
            {timePart}
          </span>
        );
      },
    },
    {
      accessorKey: "payment_time",
      header: t("cl_payout_time"),
      cell: ({ row }) => {
        const payment_time = row.original.payment_time;
        const betting_time = row.original.betting_time;
        const rawString =
          payment_time == null ? String(betting_time) : String(payment_time);
        const parts = formatLocalDateTime(rawString).split(" ");
        if (parts.length < 2) {
          return <span>{rawString}</span>;
        }
        const datePart = parts[0];
        const timePart = parts[1].split(".")[0];

        return (
          <span>
            {datePart}
            <br />
            {timePart}
          </span>
        );
      },
    },
    { accessorKey: "ip_address", header: t("cl_ip") },
    {
      accessorKey: "bet_state",
      header: t("cl_settlement"),
      cell: ({ row }) => {
        const cancel_flg = row.original.cancel_flg;
        const betState = row.original.bet_state;
        const stateText = cancel_flg
          ? t("cl_cancelled")
          : betState
          ? t("cl_settled")
          : t("cl_unsettled");

        return <span>{stateText}</span>;
      },
    },
  ];

  const columnSummary: ColumnDef<SummaryResults>[] = [
    { accessorKey: "total_betting_amount", header: t("cl_total_bet") },
    { accessorKey: "total_valid_amount", header: t("cl_total_valid_bet") },
    { accessorKey: "total_win_loss_amount", header: t("cl_total_win_lose") },
    { accessorKey: "total_rows", header: t("cl_total_order_count") },
    {
      accessorKey: "total_commission",
      header: t("cl_total_commission"),
      cell: ({ getValue }) => {
        const data = getValue() as number;
        return <span>{parseFloat(Number(data).toFixed(3)).toString()}</span>;
      },
    },
  ];

  return (
    <div>
      {!illegal && !prohibited ? (
        <div>
          <CommonSearchPanel
            key={searchKey}
            onSearch={handleSearch}
            onExport={handleExport}
            initFlg={true}
            commonPage={currentPage}
            commonPageSize={pageSize}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-2">
              <InputField
                id="customerAccountInput"
                label={t("cl_account")}
                value={customerAccount}
                required={false}
                labelWidth={dynamicLabelWidth}
                labelClassName="justify-end"
                horizontal={true}
                inputWidth="w-50"
                onChange={(e) => {
                  setCustomerAccount(e.target.value);
                }}
              />
              <InputField
                id="shoeSizeInput"
                label={t("cl_boot_no")}
                value={shoeSize}
                required={false}
                labelWidth={dynamicLabelWidth}
                labelClassName="justify-end"
                onChange={(e) => {
                  setShoeSize(e.target.value);
                }}
              />
              <InputField
                id="numberOfMouthsInput"
                label={t("cl_round_no")}
                value={numberOfMouths}
                required={false}
                labelWidth={dynamicLabelWidth}
                labelClassName="justify-end"
                onChange={(e) => {
                  setNumberOfMouths(e.target.value);
                }}
              />
              <SelectField
                id="game_id"
                label={t("cl_game_type")}
                required={false}
                value={gameType}
                labelWidth={dynamicLabelWidth}
                labelClassName="justify-end"
                onChange={(newValue) => setGameType(newValue)}
                options={games.map((d) => ({
                  value: String(d.id),
                  label:
                    d.type === "NIUNIU"
                      ? t("cl_niuniu")
                      : d.type === "BACCARAT"
                      ? t("cl_baccarat")
                      : d.type === "LONGHU"
                      ? t("cl_dragon_tiger")
                      : d.name,
                }))}
                selectWidth="w-full"
                placeholder={t("cl_all")}
              />
              <SelectField
                id="desk_id"
                label={t("cl_table_no")}
                required={false}
                value={deskNo}
                labelWidth={dynamicLabelWidth}
                labelClassName="justify-end"
                onChange={(newValue) => setDeskNo(newValue)}
                options={desks.map((d) => ({
                  value: String(d.id),
                  label: d.name,
                }))}
                selectWidth="w-full"
                placeholder={t("cl_all")}
              />
              <SelectField
                id="cancel_flg"
                label={t("cl_cancel")}
                required={false}
                value={cancelFlg}
                labelWidth={dynamicLabelWidth}
                labelClassName="justify-end"
                onChange={(newValue) => setCancelFlg(newValue)}
                options={cancels.map((d) => ({
                  value: String(d.id),
                  label: d.name,
                }))}
                selectWidth="w-full"
                placeholder={t("cl_all")}
              />
              <SelectField
                id="recalculation_flg"
                label={t("cl_recalculate")}
                required={false}
                value={recalculationFlg}
                labelWidth={dynamicLabelWidth}
                labelClassName="justify-end"
                onChange={(newValue) => setRecalculationFlg(newValue)}
                options={recalculations.map((d) => ({
                  value: String(d.id),
                  label: d.name,
                }))}
                selectWidth="w-full"
                placeholder={t("cl_all")}
              />
              <SelectField
                id="settlement_flg"
                label={t("cl_settlement")}
                required={false}
                value={settlementFlg}
                labelWidth={dynamicLabelWidth}
                labelClassName="justify-end"
                onChange={(newValue) => setSettlementFlg(newValue)}
                options={settlements.map((d) => ({
                  value: String(d.id),
                  label: d.name,
                }))}
                selectWidth="w-full"
                placeholder={t("cl_all")}
              />
            </div>
          </CommonSearchPanel>
          <div className="mt-2">
            <DataTable columns={columnSummary} data={summaryResults} />
          </div>
          <div className="mt-2">
            <DataTable columns={columns} data={codeLookups} />
          </div>
          <div className="sticky bottom-0 bg-white border-t p-4 flex justify-between items-center">
            <BasePagination
              currentPage={currentPage}
              totalItems={totalItems}
              initialLimit={pageSize}
              onPageChange={handlePageChange}
              onLimitChange={handleLimitChange}
            />
          </div>
          <ConfirmDialog
            open={errorDialogOpen}
            onClose={() => {
              setErrorDialogOpen(false);
              setCustomerAccount("");
              setShoeSize("");
              setNumberOfMouths("");
              setGameType("");
              setDeskNo("");
              setCancelFlg("");
              setRecalculationFlg("");
              setSettlementFlg("");
              handleReload();
            }}
            status="fail"
            message={errorMessage ?? ""}
          />
        </div>
      ) : (
        <div
          className={`min-h-screen flex flex-col items-center justify-center relative text-white ${
            errorDialogOpen ? "bg-gray-200" : "bg-[#483e39]"
          }`}
        >
          <ConfirmDialog
            open={errorDialogOpen}
            onClose={() => {
              setErrorDialogOpen(false);
              navigate("/admin");
            }}
            status="fail"
            message={errorMessage ?? ""}
          />
        </div>
      )}
    </div>
  );
};

export default CodeLookup;
