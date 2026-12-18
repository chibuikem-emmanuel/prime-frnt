
import React from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Bitcoin,
  Wallet,
  CheckCircle2,
} from "lucide-react";

const transactions = [
  {
    id: 1,
    type: "Deposit",
    coin: "Bitcoin",
    symbol: "BTC",
    amount: "+0.025 BTC",
    value: "$2,450.00",
    icon: Bitcoin,
    color: "text-emerald-400",
    bg: "bg-emerald-500/10",
    arrow: ArrowDownLeft,
  },
  {
    id: 2,
    type: "Withdrawal",
    coin: "Ethereum",
    symbol: "ETH",
    amount: "-1.20 ETH",
    value: "$3,200.00",
    icon: Wallet,
    color: "text-red-400",
    bg: "bg-red-500/10",
    arrow: ArrowUpRight,
  },
  {
    id: 3,
    type: "Deposit",
    coin: "USDT",
    symbol: "USDT",
    amount: "+1,500 USDT",
    value: "$1,500.00",
    icon: Wallet,
    color: "text-emerald-400",
    bg: "bg-emerald-500/10",
    arrow: ArrowDownLeft,
  },
  {
    id: 4,
    type: "Withdrawal",
    coin: "Bitcoin",
    symbol: "BTC",
    amount: "-0.015 BTC",
    value: "$1,470.00",
    icon: Bitcoin,
    color: "text-red-400",
    bg: "bg-red-500/10",
    arrow: ArrowUpRight,
  },
  {
    id: 5,
    type: "Deposit",
    coin: "Ethereum",
    symbol: "ETH",
    amount: "+0.85 ETH",
    value: "$2,100.00",
    icon: Wallet,
    color: "text-emerald-400",
    bg: "bg-emerald-500/10",
    arrow: ArrowDownLeft,
  },
];

const CryptoTransactions = () => {
  const animatedTransactions = [...transactions, ...transactions];

  return (
    <section className="bg-[#06172c] py-20 px-6 lg:px-16 overflow-hidden">

      <div className="max-w-7xl mx-auto">

        {/* Heading */}
        <div className="text-center mb-14">
          <h2 className="text-white text-3xl md:text-5xl font-bold mb-5">
            Deposits & Withdrawals
          </h2>
        </div>

        {/* Transaction Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">

          {/* Deposits */}
          <div className="bg-[#0b2542] border border-emerald-500/20 rounded-2xl p-6 md:p-8">

            <div className="flex items-center gap-3 mb-8">
              <div className="bg-emerald-500/10 p-3 rounded-xl">
                <ArrowDownLeft className="text-emerald-400" size={26} />
              </div>

              <div>
                <h3 className="text-white text-xl font-bold">
                 Deposits
                </h3>
                <p className="text-gray-400 text-sm">
                  Incoming transaction
                </p>
              </div>
            </div>

            <div className="relative h-[350px] overflow-hidden">

              <div className="animate-crypto-up space-y-4">

                {animatedTransactions
                  .filter((item) => item.type === "Deposit")
                  .map((item, index) => {
                    const Icon = item.icon;

                    return (
                      <div
                        key={`${item.id}-${index}`}
                        className="flex items-center justify-between bg-[#06172c] border border-gray-700/60 rounded-xl p-4"
                      >
                        <div className="flex items-center gap-3">
                          <div className={`${item.bg} p-3 rounded-full`}>
                            <Icon className={item.color} size={22} />
                          </div>

                          <div>
                            <h4 className="text-white font-semibold">
                              {item.coin}
                            </h4>
                            <p className="text-gray-400 text-xs">
                              {item.type}
                            </p>
                          </div>
                        </div>

                        <div className="text-right">
                          <p className="text-emerald-400 font-bold">
                            {item.amount}
                          </p>
                          <p className="text-gray-400 text-xs">
                            {item.value}
                          </p>
                        </div>

                        <CheckCircle2
                          className="text-emerald-400 hidden sm:block"
                          size={18}
                        />
                      </div>
                    );
                  })}

              </div>

              <div className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#0b2542] to-transparent pointer-events-none"></div>
              <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0b2542] to-transparent pointer-events-none"></div>

            </div>
          </div>

          {/* Withdrawals */}
          <div className="bg-[#0b2542] border border-red-500/20 rounded-2xl p-6 md:p-8">

            <div className="flex items-center gap-3 mb-8">
              <div className="bg-red-500/10 p-3 rounded-xl">
                <ArrowUpRight className="text-red-400" size={26} />
              </div>

              <div>
                <h3 className="text-white text-xl font-bold">
                   Withdrawals
                </h3>
                <p className="text-gray-400 text-sm">
                  Outgoing transaction
                </p>
              </div>
            </div>

            <div className="relative h-[350px] overflow-hidden">

              <div className="animate-crypto-up space-y-4">

                {animatedTransactions
                  .filter((item) => item.type === "Withdrawal")
                  .map((item, index) => {
                    const Icon = item.icon;

                    return (
                      <div
                        key={`${item.id}-${index}`}
                        className="flex items-center justify-between bg-[#06172c] border border-gray-700/60 rounded-xl p-4"
                      >
                        <div className="flex items-center gap-3">
                          <div className={`${item.bg} p-3 rounded-full`}>
                            <Icon className={item.color} size={22} />
                          </div>

                          <div>
                            <h4 className="text-white font-semibold">
                              {item.coin}
                            </h4>
                            <p className="text-gray-400 text-xs">
                              {item.type}
                            </p>
                          </div>
                        </div>

                        <div className="text-right">
                          <p className="text-red-400 font-bold">
                            {item.amount}
                          </p>
                          <p className="text-gray-400 text-xs">
                            {item.value}
                          </p>
                        </div>

                        <CheckCircle2
                          className="text-emerald-400 hidden sm:block"
                          size={18}
                        />
                      </div>
                    );
                  })}

              </div>

              <div className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#0b2542] to-transparent pointer-events-none"></div>
              <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0b2542] to-transparent pointer-events-none"></div>

            </div>
          </div>

        </div>
      </div>
    </section>
  );
};

export default CryptoTransactions;
