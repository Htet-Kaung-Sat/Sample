import { getCodeLookUpData } from "@/api/admin/betResult";
import { getDesks } from "@/api/admin/desk";
import { getGames } from "@/api/admin/game";
import "@/assets/css/report_management/codelookup.css";
import BasePagination from "@/components/shared/BasePagination";
import CommonSearchPanel from "@/components/shared/CommonSearchPanel";
import DataTable from "@/components/shared/DataTable";
import SelectField from "@/components/shared/SelectField";
import { useLoading } from "@/contexts/LoadingContext";
import { CodeLookups, Desk, Game, SummaryResults } from "@/types";
import { ColumnDef } from "@tanstack/react-table";
import React, { useEffect, useState } from "react";
import { toast } from "sonner";

declare interface DefaultSelect {
  id: number;
  name: string;
}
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
  const [codePage, setCodePage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const { setIsLoading } = useLoading();

  useEffect(() => {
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
          { id: 0, name: "未結算" },
          { id: 1, name: "已結算" },
        ]);
        setCancels([
          { id: 0, name: "未撤销" },
          { id: 1, name: "已撤销" },
        ]);
        setRecalculations([
          { id: 0, name: "未重算" },
          { id: 1, name: "已重算" },
        ]);
        setSettlements([
          { id: 0, name: "未結算" },
          { id: 1, name: "已結算" },
        ]);
      } catch (err) {
        toast.error("Failed to fetch desks.");
        console.error(err);
      }
    };
    fetchGameList();
  }, []);

  const handlePageChange = async (page: number) => {
    setCodePage(page);
    const finalStartStr = startDate;
    const finalEndStr = endDate;
    await handleSearch(finalStartStr, finalEndStr, page, pageSize);
  };

  const handleLimitChange = async (limit: number) => {
    setPageSize(limit);
    setCodePage(1);
    const finalStartStr = startDate;
    const finalEndStr = endDate;
    await handleSearch(finalStartStr, finalEndStr, 1, limit);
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
      const result = await getCodeLookUpData(filters);
      setCodeLookUps(result.data.code_look_up);
      setSummaryResults(result.data.summary_result);
      setCodePage(result.data.pagination.page);
      setTotalItems(result.data.pagination.total);
    } catch (error) {
      console.error("Fetch Error:", error);
    } finally {
      setIsLoading(false);
    }
  };
  const handleExport = () => console.log("Image 2 Export");

  const columns: ColumnDef<CodeLookups>[] = [
    {
      accessorKey: "order_number",
      header: "注单号",
      cell: ({ getValue }) => {
        const data = getValue() as number;
        return <span>{data ? data : ""}</span>;
      },
    },
    {
      accessorKey: "account_number",
      header: "帐号",
      cell: ({ getValue }) => {
        if (getValue() == null) return "";
        return <span>{String(getValue())}</span>;
      },
    },
    {
      accessorKey: "real_name",
      header: "真实姓名",
      cell: ({ getValue }) => {
        if (getValue() == null) return "";
        return <span>{String(getValue())}</span>;
      },
    },
    {
      accessorKey: "desk_name",
      header: "台号",
      cell: ({ getValue }) => {
        if (getValue() == null) return "";
        return <span>{String(getValue())}</span>;
      },
    },
    { accessorKey: "bureau", header: "靴局" },
    {
      accessorKey: "bet_name",
      header: "类型",
      cell: ({ getValue }) => {
        if (getValue() == null) return "";
        return <span className="font-green">{String(getValue())}</span>;
      },
    },
    {
      accessorKey: "betting_amount",
      header: "投注",
      cell: ({ getValue }) => {
        const data = getValue() as number;
        return <span>{data ? data : 0}</span>;
      },
    },
    {
      accessorKey: "valid_amount",
      header: "有效投注",
      cell: ({ getValue }) => {
        const data = getValue() as number;
        return <span>{data ? data : 0}</span>;
      },
    },
    {
      accessorKey: "commission",
      header: "佣金",
      cell: ({ getValue }) => {
        const data = getValue() as number;
        return <span>{data ? data : 0}</span>;
      },
    },
    {
      accessorKey: "win_loss_amount",
      header: "输赢金额",
      cell: ({ getValue }) => {
        const data = getValue() as number;
        return (
          <span className={data < 0 ? "font-red" : ""}>{data ? data : 0}</span>
        );
      },
    },
    {
      accessorKey: "remaining_amount",
      header: "馀额",
      cell: ({ getValue }) => {
        const data = getValue() as number;
        return <span>{data ? data : ""}</span>;
      },
    },
    {
      accessorKey: "actual_round_results",
      header: "开奖结果",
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
      header: "输赢",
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
      header: "投注时间",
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
      header: "派彩时间",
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
    { accessorKey: "ip_address", header: "IP" },
    {
      accessorKey: "bet_state",
      header: "状态",
      cell: ({ row }) => {
        const not_cancel = row.original.not_cancel;
        const betState = row.original.bet_state;
        const stateText = !not_cancel
          ? "已撤销"
          : betState
          ? "已結算"
          : "未結算";

        return <span>{stateText}</span>;
      },
    },
  ];

  const columnSummary: ColumnDef<SummaryResults>[] = [
    {
      accessorKey: "total_betting_amount",
      header: "总投注",
      cell: ({ getValue }) => {
        const data = getValue() as number;
        return <span>{data ? data : 0}</span>;
      },
    },
    {
      accessorKey: "total_valid_amount",
      header: "总输赢",
      cell: ({ getValue }) => {
        const data = getValue() as number;
        return <span>{data ? data : 0}</span>;
      },
    },
    {
      accessorKey: "total_win_loss_amount",
      header: "总输赢",
      cell: ({ getValue }) => {
        const data = getValue() as number;
        return <span>{data ? data : 0}</span>;
      },
    },
    {
      accessorKey: "total_rows",
      header: "总下单量",
      cell: ({ getValue }) => {
        const data = getValue() as number;
        return <span>{data ? data : 0}</span>;
      },
    },
    {
      accessorKey: "total_commission",
      header: "总佣金",
      cell: ({ getValue }) => {
        const data = getValue() as number;
        return <span>{data ? data : 0}</span>;
      },
    },
  ];

  return (
    <div>
      <CommonSearchPanel
        onSearch={handleSearch}
        onExport={handleExport}
        initFlg={true}
        commonPage={codePage}
        commonPageSize={pageSize}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-2">
          <div className="filter-item">
            <label className="filter-label">客户帐号</label>
            <input
              className="filter-input"
              value={customerAccount}
              onChange={(e) => setCustomerAccount(e.target.value)}
            />
          </div>
          <div className="filter-item">
            <label className="filter-label">靴号</label>
            <input
              className="filter-input"
              value={shoeSize}
              onChange={(e) => setShoeSize(e.target.value)}
            />
          </div>
          <div className="filter-item">
            <label className="filter-label">口数</label>
            <input
              className="filter-input"
              value={numberOfMouths}
              onChange={(e) => setNumberOfMouths(e.target.value)}
            />
          </div>
          <div className="filter-item">
            <label className="filter-label">游戏类型</label>
            <SelectField
              id="game_id"
              required={false}
              value={gameType}
              onChange={(newValue) => setGameType(newValue)}
              options={games.map((d) => ({
                value: String(d.id),
                label: d.name,
              }))}
              selectWidth="w-full"
              placeholder="全部"
            />
          </div>
          <div className="filter-item">
            <label className="filter-label">桌台号</label>
            <SelectField
              id="desk_id"
              required={false}
              value={deskNo}
              onChange={(newValue) => setDeskNo(newValue)}
              options={desks.map((d) => ({
                value: String(d.id),
                label: d.name,
              }))}
              selectWidth="w-full"
              placeholder="全部"
            />
          </div>
          <div className="filter-item">
            <label className="filter-label">状态</label>
            <SelectField
              id="state_flg"
              required={false}
              value={stateFlg}
              onChange={(newValue) => setStateFlg(newValue)}
              options={states.map((d) => ({
                value: String(d.id),
                label: d.name,
              }))}
              selectWidth="w-full"
              placeholder="全部"
            />
          </div>
          <div className="filter-item">
            <label className="filter-label">撤销</label>
            <SelectField
              id="cancel_flg"
              required={false}
              value={cancelFlg}
              onChange={(newValue) => setCancelFlg(newValue)}
              options={cancels.map((d) => ({
                value: String(d.id),
                label: d.name,
              }))}
              selectWidth="w-full"
              placeholder="全部"
            />
          </div>
          <div className="filter-item">
            <label className="filter-label">重算</label>
            <SelectField
              id="recalculation_flg"
              required={false}
              value={recalculationFlg}
              onChange={(newValue) => setRecalculationFlg(newValue)}
              options={recalculations.map((d) => ({
                value: String(d.id),
                label: d.name,
              }))}
              selectWidth="w-full"
              placeholder="全部"
            />
          </div>
          <div className="filter-item">
            <label className="filter-label">結算</label>
            <SelectField
              id="settlement_flg"
              required={false}
              value={settlementFlg}
              onChange={(newValue) => setSettlementFlg(newValue)}
              options={settlements.map((d) => ({
                value: String(d.id),
                label: d.name,
              }))}
              selectWidth="w-full"
              placeholder="全部"
            />
          </div>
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
          currentPage={codePage}
          totalItems={totalItems}
          initialLimit={pageSize}
          onPageChange={handlePageChange}
          onLimitChange={handleLimitChange}
        />
      </div>
    </div>
  );
};

export default CodeLookup;
