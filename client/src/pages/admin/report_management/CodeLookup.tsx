import { getCodeLookUps } from "@/api/admin/betResult";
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
import type { DefaultSelect } from "@/types";
import { CodeLookups, Desk, Game, SummaryResults } from "@/types";
import { ColumnDef } from "@tanstack/react-table";
import { AxiosError } from "axios";
import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
const CodeLookup = () => {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [customerAccount, setCustomerAccount] = useState("");
  const [shoeSize, setShoeSize] = useState("");
  const [numberOfMouths, setNumberOfMouths] = useState("");
  const [gameType, setGameType] = useState<string>("");
  const [deskNo, setDeskNo] = useState<string>("");
  const [stateFlg, setStateFlg] = useState<string>("");
  const [cancelFlg, setCancelFlg] = useState<string>("");
  const [recalculationFlg, setRecalculationFlg] = useState<string>("");
  const [settlementFlg, setSettlementFlg] = useState<string>("");
  const [games, setGames] = useState<Game[]>([]);
  const [desks, setDesks] = useState<Desk[]>([]);
  const [states, setStates] = useState<DefaultSelect[]>([]);
  const [cancels, setCancels] = useState<DefaultSelect[]>([]);
  const [recalculations, setRecalculations] = useState<DefaultSelect[]>([]);
  const [settlements, setSettlements] = useState<DefaultSelect[]>([]);
  const [codeLookups, setCodeLookUps] = useState<CodeLookups[]>([]);
  const [summaryResults, setSummaryResults] = useState<SummaryResults[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [errorDialogOpen, setErrorDialogOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const { setIsLoading } = useLoading();
  const didFetch = useRef(false);
  const { t, i18n } = useTranslation();
  const isEn = i18n.language === "en";
  const dynamicLabelWidth = isEn ? "md:w-20" : "md:w-15";

  useEffect(() => {
    if (!didFetch.current) {
      const fetchDeskList = async () => {
        try {
          const result = await getDesks();
          const deskData: Desk[] = result.data.desks || [];
          setDesks(deskData);
          setGameType("");
        } catch (err) {
          toast.error("Failed to fetch desks.");
          console.error(err);
        }
      };
      fetchDeskList();
      const fetchGameList = async () => {
        try {
          const result = await getGames();
          const gameData: Game[] = result.data.games || [];
          setGames(gameData);
          setStates([
            { id: 0, name: "未結算", name_eng: "Unsettled" },
            { id: 1, name: "已結算", name_eng: "Settled" },
          ]);
          setCancels([
            { id: 0, name: "未撤销", name_eng: "Unsettled" },
            { id: 1, name: "已撤销", name_eng: "Settled" },
          ]);
          setRecalculations([
            { id: 0, name: "未重算", name_eng: "Unsettled" },
            { id: 1, name: "已重算", name_eng: "Settled" },
          ]);
          setSettlements([
            { id: 0, name: "未結算", name_eng: "Unsettled" },
            { id: 1, name: "已結算", name_eng: "Settled" },
          ]);
        } catch (err) {
          toast.error("Failed to fetch desks.");
          console.error(err);
        }
      };
      fetchGameList();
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
    commonPageSize?: number | undefined
  ) => {
    setStartDate(startDate);
    setEndDate(endDate);
    setCodeLookUps([]);
    const filters = {
      startDate,
      endDate,
      customerAccount,
      shoeSize,
      numberOfMouths,
      gameType: parseInt(gameType),
      deskNo: parseInt(deskNo),
      stateFlg: parseInt(stateFlg),
      cancelFlg: parseInt(cancelFlg),
      recalculationFlg: parseInt(recalculationFlg),
      settlementFlg: parseInt(settlementFlg),
      page: commonPage,
      pageSize: commonPageSize,
    };
    try {
      setIsLoading(true);
      const result = await getCodeLookUps(filters);
      setCodeLookUps(result.data.codeLookups);
      setSummaryResults(result.data.summaryResult);
      setCurrentPage(result.data.pagination.page);
      setTotalItems(result.data.pagination.total);
      setIsLoading(false);
    } catch (error) {
      if (error instanceof AxiosError) {
        setErrorMessage(error.response?.data?.message || "查无资料");
      } else {
        setErrorMessage("An unexpected error occurred");
      }
      setIsLoading(false);
      setErrorDialogOpen(true);
    }
  };
  const handleExport = () => console.log("Image 2 Export");

  const columns: ColumnDef<CodeLookups>[] = [
    { accessorKey: "order_number", header: t("cl_bet_id") },
    { accessorKey: "account_number", header: t("cl_account_name") },
    { accessorKey: "real_name", header: t("cl_real_name") },
    { accessorKey: "desk_name", header: t("cl_table_number") },
    { accessorKey: "bureau", header: t("cl_shoe_round") },
    {
      accessorKey: "bet_name",
      header: t("cl_type"),
      cell: ({ getValue }) => {
        if (getValue() == null) return "";
        return <span className="font-green">{String(getValue())}</span>;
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
    { accessorKey: "commission", header: t("cl_commission") },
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
      cell: ({ getValue }) => {
        if (getValue() == null) return "";
        const rawString = String(getValue());
        const items = rawString
          .split(/\s*,\s*/)
          .filter((item) => item.length > 0);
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
            {!settle_flg ? "" : row.original.win_loss_result ? "赢" : "输"}
          </span>
        );
      },
    },
    {
      accessorKey: "betting_time",
      header: t("cl_bet_time"),
      cell: ({ getValue }) => {
        const rawString = String(getValue());
        const parts = rawString.split("T");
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
        const parts = rawString.split("T");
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
      header: t("cl_status"),
      cell: ({ row }) => {
        const cancel_flg = row.original.cancel_flg;
        const betState = row.original.bet_state;
        const stateText = cancel_flg
          ? "已撤销"
          : betState
          ? "已結算"
          : "未結算";

        return <span>{stateText}</span>;
      },
    },
  ];

  const columnSummary: ColumnDef<SummaryResults>[] = [
    { accessorKey: "total_betting_amount", header: t("cl_total_bet") },
    { accessorKey: "total_valid_amount", header: t("cl_total_valid_bet") },
    { accessorKey: "total_win_loss_amount", header: t("cl_total_win_lose") },
    { accessorKey: "total_rows", header: t("cl_total_order_count") },
    { accessorKey: "total_commission", header: t("cl_total_commission") },
  ];

  return (
    <div>
      {!errorDialogOpen ? (
        <div>
          <CommonSearchPanel
            onSearch={handleSearch}
            onExport={handleExport}
            initFlg={true}
            commonPage={currentPage}
            commonPageSize={pageSize}
          >
            <div className="grid grid-cols-3 md:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-2">
              <InputField
                id="customerAccountInput"
                label={t("cl_account")}
                defaultValue={customerAccount}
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
                defaultValue={shoeSize}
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
                defaultValue={numberOfMouths}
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
                  label: i18n.language === "en" ? d.type : d.name,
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
                id="state_flg"
                label={t("cl_status")}
                required={false}
                value={stateFlg}
                labelWidth={dynamicLabelWidth}
                labelClassName="justify-end"
                onChange={(newValue) => setStateFlg(newValue)}
                options={states.map((d) => ({
                  value: String(d.id),
                  label:
                    i18n.language === "en"
                      ? String(d.name_eng)
                      : String(d.name),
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
                  label:
                    i18n.language === "en"
                      ? String(d.name_eng)
                      : String(d.name),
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
                  label:
                    i18n.language === "en"
                      ? String(d.name_eng)
                      : String(d.name),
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
                  label:
                    i18n.language === "en"
                      ? String(d.name_eng)
                      : String(d.name),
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
        </div>
      ) : (
        <div
          className={`min-h-screen flex flex-col items-center justify-center relative text-white bg-gray-200`}
        >
          <ConfirmDialog
            open={errorDialogOpen}
            onClose={() => {
              setCustomerAccount("");
              setShoeSize("");
              setNumberOfMouths("");
              setGameType("");
              setDeskNo("");
              setStateFlg("");
              setCancelFlg("");
              setRecalculationFlg("");
              setSettlementFlg("");
              setErrorDialogOpen(false);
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
