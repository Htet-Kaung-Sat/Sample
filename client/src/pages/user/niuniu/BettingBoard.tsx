import { cancelBetResult, createBetResult } from "@/api/user";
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
  const socket = getSocket();
  const [selectedCoin, setSelectedCoin] = useState<{
    value: number;
    image: string;
  } | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmMessage, setConfirmMessage] = useState<string | null>(null);
  const [showKeypad, setShowKeypad] = useState(false);
  const [amount, setAmount] = useState("0");
  const [netAmount, setNetAmount] = useState(0);
  const [results, setResults] = useState<Result[]>([]);
  const [gameResult, setGameResult] = useState<string>("");
  const [changeResult, setChangeResult] = useState(0);
  const rawWinners = gameResult ? gameResult.split("|") : [];
  const [pendingBets, setPendingBets] = useState<
    Record<string, { id: number; amount: number; image: string }>
  >({});
  const [confirmedBets, setConfirmedBets] = useState<
    Record<string, { id: number; amount: number; image: string }>
  >({});
  const { status, betBalance, setBetBalance, user, lastRound, triggerRefresh } =
    useGameContext();

  const hasPendingBets = Object.keys(pendingBets).length > 0;
  const hasConfirmedBets = Object.keys(confirmedBets).length > 0;

  useEffect(() => {
    if (!desk?.id || !user?.id) return;

    const netAmountEvent = `desk:${desk.id}:user:${user.id}:net-amount`;

    const handleNetAmount = (payload: { net_amount: number }) => {
      setNetAmount(payload.net_amount);

      setTimeout(() => {
        setNetAmount(0);
      }, 3000);
    };

    socket.on(netAmountEvent, handleNetAmount);

    return () => {
      socket.off(netAmountEvent, handleNetAmount);
    };
  }, [desk?.id, user?.id]);

  useEffect(() => {
    if (!desk?.id) return;

    const event = `desk:${desk.id}:invalid-game`;

    socket.on(event, () => {
      setPendingBets({});
      setConfirmedBets({});
      setBetBalance(0);
      setAmount("0");
      setNetAmount(0);
      setGameResult("");
      setChangeResult((prev) => prev + 1);
      setConfirmMessage(null);
      setErrorMessage(null);

      triggerRefresh();
    });

    return () => {
      socket.off(event);
    };
  }, [desk?.id]);

  const getBasePlayerKey = (key: string) => {
    return key.replace(/(Even|Double)$/i, "");
  };
  const winnerBases = rawWinners.map((w) => getBasePlayerKey(w));

  useEffect(() => {
    const resultEvent = `desk:${desk.id}:updateResult`;

    socket.on(resultEvent, (s: string) => {
      setGameResult(s);
      setChangeResult((prev) => prev + 1);

      triggerRefresh();
      setPendingBets({});
      setConfirmedBets({});
      setBetBalance(0);
      setAmount("0");
    });

    return () => {
      socket.off(resultEvent);
    };
  }, [desk]);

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

  const resultGroups = [1, 2, 3].map((idx) => ({
    index: idx,
    banker: results.filter(
      (r) => r.key === `banker${idx}Double` || r.key === `banker${idx}Even`
    ),
    player: results.filter(
      (r) => r.key === `player${idx}Double` || r.key === `player${idx}Even`
    ),
  }));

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
      if (user) {
        user.balance = (user.balance ?? 0) + betBalance;
      }

      await cancelBetResult({
        last_round: lastRound.id,
      });

      setConfirmedBets({});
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

  return (
    <>
      <div
        className={cn(
          "absolute -top-36 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center pointer-events-none",
          netAmount >= 5 ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
      >
        <img src="/images/win.png" alt="win" className="h-46 z-10" />
        <div className="absolute top-38 text-white text-4xl text-center bg-black/30 w-full py-14">
          贏得 {netAmount}
        </div>
      </div>
      <div
        className={cn(
          "absolute -top-36 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center pointer-events-none",
          netAmount <= -5 ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
      >
        <img src="/images/lose.png" alt="lose" className="h-46 z-20" />
        <div className="absolute top-38 text-white text-4xl text-center bg-black/30 w-full py-14">
          輸了 {Math.abs(netAmount)}
        </div>
      </div>

      <div className="flex justify-center gap-15 p-1 w-full mb-8">
        {resultGroups.map((result, i) => {
          const boardStyle =
            i === 0
              ? "skew-x-[-10deg]"
              : i === 2
                ? "skew-x-[10deg]"
                : "trapezoid-item";

          return (
            <div
              key={result.index}
              className="relative"
              style={{ perspective: "800px" }}
            >
              <div
                className={cn(
                  "bg-[#0b2c0b]/80 p-0 w-100 h-60 grid grid-cols-2 border-3 border-gray-300 rounded-3xl",
                  "transition-transform duration-300",
                  boardStyle
                )}
                style={{
                  transformOrigin: "center bottom",
                }}
              >
                {/* BANKER */}
                {result.banker.map((result, i) => (
                  <div
                    key={`${result.id}-${changeResult}`}
                    onClick={() =>
                      result.id && handleBetClick(result.id, result.key)
                    }
                    className={cn(
                      "border-b-3 border-gray-300 flex items-center justify-center cursor-pointer relative",
                      i === 0 && "border-r-3",
                      winnerBases.some((w) =>
                        w.startsWith(getBasePlayerKey(result.key))
                      ) && "flash-win"
                    )}
                  >
                    <div className="text-red-500 font-bold text-4xl">
                      {result.name}
                    </div>

                    {(confirmedBets[result.key] || pendingBets[result.key]) && (
                      <div className="absolute top-1 right-1 flex flex-col items-end">
                        <span className="bg-green-700 text-white text-2xl px-5 rounded-sm">
                          {(
                            (confirmedBets[result.key]?.amount || 0) +
                            (pendingBets[result.key]?.amount || 0)
                          ).toLocaleString()}
                        </span>
                        <img
                          src={
                            pendingBets[result.key]?.image ||
                            confirmedBets[result.key]?.image
                          }
                          className="w-16 h-16 rounded-full rotate-swing"
                        />
                      </div>
                    )}
                  </div>
                ))}

                {/* PLAYER */}
                {result.player.map((result, i) => (
                  <div
                    key={`${result.id}-${changeResult}`}
                    onClick={() =>
                      result.id && handleBetClick(result.id, result.key)
                    }
                    className={cn(
                      "border-gray-300 flex items-center justify-center cursor-pointer relative",
                      i === 0 && "border-r-3",
                      winnerBases.some((w) =>
                        w.startsWith(getBasePlayerKey(result.key))
                      ) && "flash-win"
                    )}
                  >
                    <div className="text-blue-500 font-bold text-4xl">
                      {result.name}
                    </div>

                    {(confirmedBets[result.key] || pendingBets[result.key]) && (
                      <div className="absolute top-1 right-1 flex flex-col items-end">
                        <span className="bg-green-700 text-white text-2xl px-5 rounded-sm">
                          {(
                            (confirmedBets[result.key]?.amount || 0) +
                            (pendingBets[result.key]?.amount || 0)
                          ).toLocaleString()}
                        </span>
                        <img
                          src={
                            pendingBets[result.key]?.image ||
                            confirmedBets[result.key]?.image
                          }
                          className="w-16 h-16 rounded-full rotate-swing"
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}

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
            className="w-30 p-7 text-3xl"
            onClick={handleRemove}
          >
            撤销
          </Button>
        )}

        {hasPendingBets && status === "betting" && (
          <>
            <Button
              variant="success"
              className="w-30 p-7"
              onClick={handleConfirm}
            >
              <Icon icon="mingcute:check-fill" className="!w-16 !h-16" />
            </Button>

            <Button
              variant="secondary"
              className="w-30 p-7"
              onClick={handleCancel}
            >
              <Icon icon="maki:cross" className="!w-16 !h-16" />
            </Button>
          </>
        )}
      </div>

      <div className="flex items-center justify-center gap-5 absolute right-0">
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
        <div className="flex items-center justify-center bg-black right-0 rounded-sm">
          <Icon
            icon="ep:arrow-left-bold"
            width="48"
            height="48"
            className="text-yellow-500 cursor-pointer hover:text-gray-300 flex-shrink-0"
          />

          <div
            ref={scrollRef}
            className="flex items-center justify-start gap-3 overflow-x-auto overflow-y-hidden p-2 scrollbar-hide scroll-smooth w-140"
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
