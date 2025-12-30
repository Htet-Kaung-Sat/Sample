import {
  cancelBetResult,
  createBetResult,
  updateBetKey,
  updateBetResult,
} from "@/api/user";
import { getResultsByDesk } from "@/api/user";
import { Button } from "@/components/ui/button";
import { Icons } from "@/components/ui/icons";
import { useGameContext } from "@/contexts/GameContext";
import { getSocket } from "@/lib/socket";
import { cn } from "@/lib/utils";
import { Desk, Result } from "@/types";
import { getPublicIp } from "@/utils/PublicIp";
import { Icon } from "@iconify/react";
import { useEffect, useRef, useState } from "react";

interface GamePlayerProps {
  desk: Desk;
}

const coins = [
  { value: 5, image: "/images/coins/5chip.png" },
  { value: 10, image: "/images/coins/10chip.png" },
  { value: 50, image: "/images/coins/50chip.png" },
  { value: 100, image: "/images/coins/100chip.png" },
  { value: 500, image: "/images/coins/500chip.png" },
  { value: 1000, image: "/images/coins/1000chip.png" },
  { value: 5000, image: "/images/coins/5000chip.png" },
  { value: 10000, image: "/images/coins/10000chip.png" },
];

const BettingBoard: React.FC<GamePlayerProps> = ({ desk }) => {
  const confirmedKey = `betting_confirmedBets_${desk.id}`;
  const [selectedCoin, setSelectedCoin] = useState<{
    value: number;
    image: string;
  } | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmMessage, setConfirmMessage] = useState<string | null>(null);
  const [showKeypad, setShowKeypad] = useState(false);
  const [amount, setAmount] = useState("0");
  const [results, setResults] = useState<Result[]>([]);
  const [gameResult, setGameResult] = useState<string>("");
  const winners = gameResult ? gameResult.split("|") : [];
  const [changeResult, setChangeResult] = useState(0);
  const [pendingBets, setPendingBets] = useState<
    Record<string, { id: number; amount: number; image: string }>
  >({});
  const [confirmedBets, setConfirmedBets] = useState<
    Record<string, { id: number; amount: number; image: string }>
  >(() => {
    try {
      const stored = localStorage.getItem(confirmedKey);
      return stored ? JSON.parse(stored) : {};
    } catch {
      return {};
    }
  });

  const { status, betBalance, setBetBalance, user, lastRound, triggerRefresh } =
    useGameContext();

  const hasPendingBets = Object.keys(pendingBets).length > 0;
  const hasConfirmedBets = Object.keys(confirmedBets).length > 0;

  useEffect(() => {
    const socket = getSocket();

    const resultEvent = `desk:${desk.id}:updateResult`;

    socket.on(resultEvent, (s: string) => {
      setGameResult(s);
      setChangeResult((prev) => prev + 1);
    });

    return () => {
      socket.off(resultEvent);
    };
  }, [desk]);

  useEffect(() => {
    localStorage.setItem(confirmedKey, JSON.stringify(confirmedBets));
  }, [confirmedBets]);

  useEffect(() => {
    calculateFinalResult();
  }, [changeResult]);

  const calculateFinalResult = async () => {
    if (!gameResult || !lastRound) {
      return { totalWin: 0, totalLose: 0, net: 0 };
    }

    if (!confirmedBets || Object.keys(confirmedBets).length === 0) {
      return { totalWin: 0, totalLose: 0, net: 0 };
    }

    const winners = gameResult.split("|");
    let totalWin = 0;
    let totalLose = 0;

    const updateArray = [];

    for (const betKey of Object.keys(confirmedBets)) {
      const bet = confirmedBets[betKey];
      if (!bet || typeof bet.amount !== "number") continue;

      let finalBetKey = betKey;

      if (betKey === "supertwoSix" && winners.includes("superthreeSix")) {
        finalBetKey = "superthreeSix";
        const super_result = results.find((r) => r.key === finalBetKey);
        if (super_result?.id) {
          await updateBetKey({
            last_round: lastRound.id,
            result_id: bet.id,
            new_result_id: super_result.id,
          });
        }
      }

      const winResult = results.find((r) => r.key === finalBetKey);
      const isWinner = winners.includes(finalBetKey);
      const ratio = winResult?.ratio ? winResult.ratio : 1;

      const finalAmount = isWinner ? bet.amount * ratio : bet.amount;

      if (isWinner) totalWin += finalAmount;
      else totalLose += finalAmount;

      if (!winResult?.id) {
        console.error("Result config not found for key:", finalBetKey);
        continue;
      }

      updateArray.push({
        result_id: winResult.id,
        win_lose_flg: isWinner,
      });
    }

    try {
      await updateBetResult({
        last_round: lastRound.id,
        results: updateArray,
      });

      triggerRefresh();
    } catch (error) {
      console.error("Failed to update bet result:", error);
    }

    const net = totalWin - totalLose;

    setPendingBets({});
    setConfirmedBets({});
    localStorage.removeItem(confirmedKey);
    setBetBalance(0);
    setAmount("0");

    return { totalWin, totalLose, net };
  };

  useEffect(() => {
    if (status !== "betting") {
      setPendingBets({});
    }
  }, [status]);

  useEffect(() => {
    fetchResults();
  }, []);

  const fetchResults = async () => {
    if (!desk.id) return;
    try {
      const result = await getResultsByDesk(desk.id);
      setResults(result.data.results);
    } catch (err) {
      console.error("Failed to fetch Baccarat results:", err);
    }
  };

  const scrollRef = useRef<HTMLDivElement>(null);

  const handleKeyPress = (key: string) => {
    if (key === "C") return setAmount("0");
    if (key === "OK") return setShowKeypad(false);

    if ((key === "0" || key === "00" || key === "000") && amount === "0")
      return;

    if (amount === "0") setAmount(key);
    else setAmount(amount + key);
  };

  const handleBetClick = (result_id: number, key: string) => {
    if (status !== "betting") return setErrorMessage("非下注时间内");
    if (!selectedCoin) return setErrorMessage("尚未选择筹码");

    const numericAmount = parseInt(amount || "0");
    const betAmount =
      numericAmount > 0
        ? numericAmount * selectedCoin.value
        : selectedCoin.value;

    const newPending = {
      ...pendingBets,
      [key]: {
        id: result_id,
        amount: (pendingBets[key]?.amount || 0) + betAmount,
        image: selectedCoin.image,
      },
    };

    const totalPending = Object.values(newPending).reduce(
      (sum, b) => sum + b.amount,
      0
    );

    const balance = user?.balance || 0;

    if (totalPending > balance) {
      setErrorMessage("余额不足");
      return;
    }

    setPendingBets(newPending);
  };

  const handleCancel = () => {
    setPendingBets({});
  };

  const handleConfirm = async () => {
    if (!hasPendingBets || !lastRound) return;
    setConfirmMessage("pending");

    try {
      const ip = await getPublicIp();

      const betArrayForAPI = Object.keys(pendingBets).map((key) => ({
        result_id: pendingBets[key].id,
        amount: pendingBets[key].amount,
      }));

      const betArrayLocal = Object.keys(pendingBets).map((key) => ({
        key,
        result_id: pendingBets[key].id,
        amount: pendingBets[key].amount,
        image: pendingBets[key].image,
      }));

      await createBetResult({
        last_round: lastRound.id,
        ip_address: ip,
        bets: betArrayForAPI,
      });

      const newConfirmedBets = { ...confirmedBets };

      betArrayLocal.forEach((bet) => {
        if (newConfirmedBets[bet.key]) {
          newConfirmedBets[bet.key].amount += bet.amount;
        } else {
          newConfirmedBets[bet.key] = {
            id: bet.result_id,
            amount: bet.amount,
            image: bet.image,
          };
        }
      });

      const totalAmount = betArrayLocal.reduce(
        (sum, bet) => sum + bet.amount,
        0
      );
      if (user && user.balance) user.balance -= totalAmount;

      const totalConfirmed = Object.values(newConfirmedBets).reduce(
        (sum, bet) => sum + bet.amount,
        0
      );

      setConfirmedBets(newConfirmedBets);
      setPendingBets({});
      setAmount("0");
      setBetBalance(totalConfirmed);
      setConfirmMessage("success");
    } catch (err) {
      console.error("Failed to confirm bets:", err);
      setErrorMessage("投注失败");
      setConfirmMessage(null);
    }
  };

  const handleRemove = async () => {
    if (!lastRound) return;

    setConfirmMessage("pending");

    try {
      if (user && user.balance) {
        user.balance = user.balance + betBalance;
      }

      await cancelBetResult({
        last_round: lastRound.id,
      });

      setConfirmedBets({});
      localStorage.removeItem(confirmedKey);
      setBetBalance(0);
      setAmount("0");

      setConfirmMessage("cancelled");
    } catch (error) {
      console.error("Failed to remove bets:", error);
    }
  };

  useEffect(() => {
    if (errorMessage) {
      const timer = setTimeout(() => setErrorMessage(null), 2000);
      return () => clearTimeout(timer);
    }
  }, [errorMessage]);

  useEffect(() => {
    if (confirmMessage) {
      const timer = setTimeout(() => setConfirmMessage(null), 2000);
      return () => clearTimeout(timer);
    }
  }, [confirmMessage]);

  const playerPair = results.find((r) => r.key === "playerPair");
  const playerBet = results.find((r) => r.key === "player");
  const tie = results.find((r) => r.key === "tie");
  const superTwoSix = results.find((r) => r.key === "supertwoSix");
  const superThreeSix = results.find((r) => r.key === "superthreeSix");
  const bankerBet = results.find((r) => r.key === "banker");
  const bankerPair = results.find((r) => r.key === "bankerPair");

  const getSuperSixAmount = () =>
    (pendingBets["supertwoSix"]?.amount || 0) +
    (pendingBets["superthreeSix"]?.amount || 0) +
    (confirmedBets["supertwoSix"]?.amount || 0) +
    (confirmedBets["superthreeSix"]?.amount || 0);

  const getSuperSixImage =
    pendingBets["supertwoSix"]?.image ||
    pendingBets["superthreeSix"]?.image ||
    confirmedBets["supertwoSix"]?.image ||
    confirmedBets["superthreeSix"]?.image;

  return (
    <>
      <div className="flex justify-center gap-3 p-1 w-full mb-8">
        <div className="flex justify-center items-stretch bg-[#0b2c0b]/80 border-3 border-gray-300 rounded-lg overflow-hidden">
          {playerPair && (
            <BetCell
              key={`${playerPair.key}-${changeResult}`}
              result={playerPair}
              onClick={() => handleBetClick(playerPair.id!, playerPair.key)}
              isWin={winners.includes(playerPair.key)}
              pendingAmount={pendingBets[playerPair.key]?.amount}
              confirmedAmount={confirmedBets[playerPair.key]?.amount}
              image={
                pendingBets[playerPair.key]?.image ||
                confirmedBets[playerPair.key]?.image
              }
            />
          )}

          {playerBet && (
            <BetCell
              key={`${playerBet.key}-${changeResult}`}
              result={playerBet}
              onClick={() => handleBetClick(playerBet.id!, playerBet.key)}
              isWin={winners.includes(playerBet.key)}
              pendingAmount={pendingBets[playerBet.key]?.amount}
              confirmedAmount={confirmedBets[playerBet.key]?.amount}
              image={
                pendingBets[playerBet.key]?.image ||
                confirmedBets[playerBet.key]?.image
              }
            />
          )}

          <div className="flex flex-col w-[180px] h-[150px] border-l-3 border-gray-300">
            {tie && (
              <BetCell
                key={`${tie.key}-${changeResult}`}
                half
                result={tie}
                onClick={() => handleBetClick(tie.id!, tie.key)}
                isWin={winners.includes(tie.key)}
                pendingAmount={pendingBets[tie.key]?.amount}
                confirmedAmount={confirmedBets[tie.key]?.amount}
                image={
                  pendingBets[tie.key]?.image || confirmedBets[tie.key]?.image
                }
              />
            )}

            {(superTwoSix || superThreeSix) && (
              <BetCell
                key={`superSix-${changeResult}`}
                half
                result={{
                  ...(superTwoSix || superThreeSix)!,
                  key: "superSix",
                  name: "超6",
                }}
                onClick={() => {
                  if (superTwoSix?.id) {
                    handleBetClick(superTwoSix.id, superTwoSix.key);
                  }
                }}
                isWin={
                  winners.includes("supertwoSix") ||
                  winners.includes("superthreeSix")
                }
                pendingAmount={getSuperSixAmount()}
                confirmedAmount={0}
                image={getSuperSixImage}
              />
            )}
          </div>

          {bankerBet && (
            <BetCell
              key={`${bankerBet.key}-${changeResult}`}
              result={bankerBet}
              onClick={() => handleBetClick(bankerBet.id!, bankerBet.key)}
              isWin={winners.includes(bankerBet.key)}
              pendingAmount={pendingBets[bankerBet.key]?.amount}
              confirmedAmount={confirmedBets[bankerBet.key]?.amount}
              image={
                pendingBets[bankerBet.key]?.image ||
                confirmedBets[bankerBet.key]?.image
              }
            />
          )}

          {bankerPair && (
            <BetCell
              key={`${bankerPair.key}-${changeResult}`}
              result={bankerPair}
              onClick={() => handleBetClick(bankerPair.id!, bankerPair.key)}
              isWin={winners.includes(bankerPair.key)}
              pendingAmount={pendingBets[bankerPair.key]?.amount}
              confirmedAmount={confirmedBets[bankerPair.key]?.amount}
              image={
                pendingBets[bankerPair.key]?.image ||
                confirmedBets[bankerPair.key]?.image
              }
            />
          )}
        </div>

        {confirmMessage && (
          <div className="absolute w-full p-3 flex items-center justify-center bg-black/60 backdrop-blur-sm z-20">
            <div className="p-6 text-center animate-fadeIn">
              <div className="flex justify-center">
                {confirmMessage !== "pending" && (
                  <Icons.circleCheck size={40} className="text-yellow-500" />
                )}
              </div>
              <p className="mb-4 text-white text-5xl font-semibold">
                {confirmMessage === "pending" && "等待中"}
                {confirmMessage === "cancelled" && "已取消投注"}
                {confirmMessage === "success" && "成功投注"}
              </p>
            </div>
          </div>
        )}

        {errorMessage && (
          <div className="absolute w-full p-3 flex items-center justify-center bg-black/60 backdrop-blur-sm z-20">
            <div className="p-6 text-center animate-fadeIn">
              <div className="flex justify-center">
                <Icons.circleAlert size={40} className="text-yellow-500" />
              </div>
              <p className="mb-4 text-white text-5xl font-semibold">
                {errorMessage}
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="absolute w-full flex justify-center items-center gap-2">
        {hasConfirmedBets && status === "betting" && (
          <Button
            variant="danger"
            className="w-30 p-6 text-3xl"
            onClick={handleRemove}
          >
            撤销
          </Button>
        )}

        {hasPendingBets && status === "betting" && (
          <>
            <Button
              variant="success"
              className="w-30 p-6"
              onClick={handleConfirm}
            >
              <Icon icon="mingcute:check-fill" className="!w-16 !h-16" />
            </Button>

            <Button
              variant="secondary"
              className="w-30 p-6"
              onClick={handleCancel}
            >
              <Icon icon="maki:cross" className="!w-16 !h-16" />
            </Button>
          </>
        )}
      </div>

      <div className="flex items-center justify-center gap-8 absolute right-0">
        <div
          className="relative cursor-pointer"
          onClick={() => setShowKeypad(true)}
        >
          <img
            src="/images/calculator.png"
            alt="calculator"
            className="w-18 object-contain"
          />
          <span
            className={cn(
              "absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-xl",
              "text-white font-bold border-2 border-yellow-500 py-1 rounded-md bg-black"
            )}
          >
            {amount}
          </span>
        </div>
        <div className="flex w-130 items-center justify-center bg-black right-0 rounded-sm">
          <Icon
            icon="ep:arrow-left-bold"
            width="48"
            height="48"
            className="text-yellow-500 cursor-pointer hover:text-gray-300 flex-shrink-0"
          />

          <div
            ref={scrollRef}
            className="flex items-center justify-start gap-3 overflow-x-auto overflow-y-hidden p-2 scrollbar-hide scroll-smooth w-110"
          >
            {coins.map((coin) => (
              <div
                key={coin.value}
                onClick={() => setSelectedCoin(coin)}
                className={cn(
                  "relative w-16 h-16 flex-shrink-0 flex items-center justify-center rounded-full border-2 border-gray-400 ",
                  "transition-transform duration-200 transform-gpu will-change-transform cursor-pointer",
                  selectedCoin?.value === coin.value
                    ? "scale-130"
                    : "hover:scale-130"
                )}
              >
                <img
                  src={coin.image}
                  alt={`coin-${coin.value}`}
                  className={`w-full h-full object-cover rounded-full transition-all duration-200 ${
                    selectedCoin?.value === coin.value
                      ? "opacity-100"
                      : "opacity-70"
                  }`}
                />
              </div>
            ))}
          </div>

          <Icon
            icon="ep:arrow-right-bold"
            width="48"
            height="48"
            className="text-yellow-500 cursor-pointer hover:text-gray-300 flex-shrink-0"
          />
        </div>

        {showKeypad && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="relative bg-[#3b2c1a] p-1 rounded-lg shadow-lg text-white w-100">
              <button
                onClick={() => setShowKeypad(false)}
                className="absolute top-[-15px] right-[-15px] text-white bg-[#3b2c1a] border-1 border-yellow-500 rounded-full w-12 h-12 flex items-center justify-center"
              >
                <Icons.x
                  className="text-white cursor-pointer hover:text-gray-300"
                  size={28}
                />
              </button>

              <div className="text-2xl font-bold mb-3 text-center bg-black p-5">
                {amount}
              </div>

              <div className="grid grid-cols-4 gap-1">
                <div className="col-span-3 grid grid-cols-3 gap-1">
                  {[
                    "1",
                    "2",
                    "3",
                    "4",
                    "5",
                    "6",
                    "7",
                    "8",
                    "9",
                    "0",
                    "00",
                    "000",
                  ].map((key, idx) => (
                    <button
                      key={idx}
                      onClick={() => key && handleKeyPress(key)}
                      className="py-3 rounded-md text-lg font-semibold bg-[#5a4631]"
                    >
                      {key}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-1 gap-1">
                  <button
                    onClick={() => handleKeyPress("C")}
                    className="py-3 rounded-md text-lg font-semibold bg-[#4b3b28]"
                  >
                    C
                  </button>
                  <button
                    onClick={() => handleKeyPress("OK")}
                    className="py-3 rounded-md text-lg font-semibold bg-green-600"
                  >
                    OK
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default BettingBoard;

interface BetCellProps {
  result: Result;
  half?: boolean;
  onClick: () => void;
  isWin: boolean;
  pendingAmount?: number;
  confirmedAmount?: number;
  image?: string;
}

const BetCell: React.FC<BetCellProps> = ({
  result,
  half = false,
  onClick,
  isWin,
  pendingAmount = 0,
  confirmedAmount = 0,
  image,
}) => {
  const totalAmount = pendingAmount + confirmedAmount;

  return (
    <div
      onClick={onClick}
      className={cn(
        "relative cursor-pointer flex flex-col justify-center items-center",
        half
          ? "h-1/2 w-full first:border-t-0 border-t-3"
          : "w-[180px] h-[150px] first:border-l-0 border-l-3 border-gray-300",
        isWin && "flash-win"
      )}
    >
      {result.key === "superSix" ? (
        <div className="flex gap-1">
          <span className="text-white font-bold text-3xl">{result.name}</span>
          <div className="flex flex-col text-white text-sm">
            <span>1:12 庄两张牌照</span>
            <span>1:20 庄三张牌照</span>
          </div>
        </div>
      ) : (
        <>
          {result.key === "banker" && (
            <span className="absolute top-0 left-0 w-full text-center text-white text-lg">
              免佣庄6点赔0.5
            </span>
          )}
          <span
            className={cn(
              "font-bold",
              half ? "text-5xl" : "text-6xl",
              result.key === "player" || result.key === "playerPair"
                ? "text-blue-400"
                : result.key === "banker" || result.key === "bankerPair"
                  ? "text-red-500"
                  : result.key === "tie"
                    ? "text-green-400"
                    : "text-white"
            )}
          >
            {result.name}
          </span>

          <span className="text-white text-3xl">1:{result.ratio}</span>
        </>
      )}

      {totalAmount > 0 && image && (
        <div className="absolute top-1 right-1">
          <span className="bg-green-700 text-white text-xl px-3 rounded-sm">
            {totalAmount.toLocaleString()}
          </span>

          <img
            src={image}
            alt="coin"
            className="w-10 h-10 rounded-full rotate-swing"
          />
        </div>
      )}
    </div>
  );
};
