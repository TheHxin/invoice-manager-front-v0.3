import { useState } from "react"
import * as api from "@/services/api"

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Label } from "@/components/ui/label"

import {
  TotalCashFlow,
  TotalInFlow,
  TotalOutFlow,
  BalanceAtDate,
  LargeTransactions,
  InvoicesForAccount,
} from "@/services/analysis"
import { TextAlignJustify } from "lucide-react"

export default function Analysis() {

    const [inputData, setInputData] = useState<string>("");
    const accounts = api.GetAccountsFromLocalStorage();
    const [account, setAccount] = useState<api.Account>({
        id: 0,
        name: ""
    });
    console.log(account)
    const invoices = api.GetInvoicesFromLocalStorage()

  const [threshold, setThreshold] = useState<number>(1000)
  const [date, setDate] = useState<string>("")

  const balanceAtDate =
    date !== ""
      ? BalanceAtDate(account, invoices, new Date(date))
      : null

  const largeTxCount = LargeTransactions(threshold, invoices, account).length
  const relatedInvoices = InvoicesForAccount(account, invoices).length

  const GetAccountFromName = (name : string) : api.Account => {
    return accounts.filter((account) => account.name === name)[0]
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <div className="fixed bottom-2 left-2">
            <Button size="icon" className="opacity-95">
                <TextAlignJustify ></TextAlignJustify>
            </Button>
        </div>
      </DialogTrigger>

      <DialogContent className="max-w-lg">
        <DialogHeader>
            <DialogTitle className="flex items-center gap-2"> 
                <Label className="font-bold text-xl">Analysis</Label>
                <Input className="text-blue-600 max-w-20 max-h-9" value={inputData} onChange={(e) => setInputData(e.target.value)}></Input>
                <Button onClick={() => setAccount(GetAccountFromName(inputData))}>search</Button>
            </DialogTitle>
        </DialogHeader>

        {/* CASH FLOW */}
        <div className="space-y-2">
          <h3 className="font-semibold">Cash Flow</h3>

          <div className="flex justify-between text-sm">
            <span>Total Inflow</span>
            <span>{TotalInFlow(account, invoices)}</span>
          </div>

          <div className="flex justify-between text-sm">
            <span>Total Outflow</span>
            <span>{TotalOutFlow(account, invoices)}</span>
          </div>

          <div className="flex justify-between font-medium">
            <span>Net Cashflow</span>
            <span>{TotalCashFlow(account, invoices)}</span>
          </div>
        </div>

        <Separator />

        {/* BALANCE AT DATE */}
        <div className="space-y-2">
          <h3 className="font-semibold">Balance at Date</h3>

          <Input
            type="date"
            value={date}
            onChange={e => setDate(e.target.value)}
          />

          {balanceAtDate !== null && (
            <p className="text-sm">
              Balance: <strong>{balanceAtDate}</strong>
            </p>
          )}
        </div>

        <Separator />

        {/* LARGE TRANSACTIONS */}
        <div className="space-y-2">
          <h3 className="font-semibold">Large Transactions</h3>

          <Input
            type="number"
            placeholder="Threshold"
            value={threshold}
            onChange={e => setThreshold(Number(e.target.value))}
          />

          <p className="text-sm">
            Transactions ≥ {threshold}:{" "}
            <strong>{largeTxCount}</strong>
          </p>
        </div>

        <Separator />

        {/* META */}
        <div className="text-sm text-muted-foreground">
          Invoices involving this account: {relatedInvoices}
        </div>
      </DialogContent>
    </Dialog>
  )
}
