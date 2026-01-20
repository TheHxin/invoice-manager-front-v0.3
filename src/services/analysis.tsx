import type { Account, Invoice } from "./api";


//cashflow 
export const TotalCashFlow = (target: Account, invoices : Invoice[]) : number => {
    let cashflow = 0;
    invoices.forEach((invoice) => {
        if(invoice.origin_name === target.name){
            cashflow = cashflow - invoice.amount
        }
        if(invoice.destination_name === target.name){
            cashflow = cashflow + invoice.amount
        }
    })

    return cashflow
}
export const TotalOutFlow = (target: Account, invoices : Invoice[]) : number => {
    let cashflow = 0;
    invoices.forEach((invoice) => {
        if(invoice.origin_name === target.name){
            cashflow = cashflow - invoice.amount
        }
    })

    return cashflow
}
export const TotalInFlow = (target: Account, invoices : Invoice[]) : number => {
    let cashflow = 0;
    invoices.forEach((invoice) => {
        if(invoice.destination_name === target.name){
            cashflow = cashflow + invoice.amount
        }
    })

    return cashflow
}

export const LargeTransactions = (threshold: number, invoices: Invoice[], account: Account) : Invoice[] => {
    return invoices.filter((invoice) => invoice.amount >= threshold && (invoice.origin_name === account.name || invoice.destination_name === account.name));
}

//invoice filters
export const OriginInvoicesForAccount = (target: Account, invoices: Invoice[]) => {
    return invoices.filter((invoice) => invoice.origin_name === target.name)
}
export const DestinationInvoicesForAccount = (target: Account, invoices: Invoice[]) => {
    return invoices.filter((invoice) => invoice.destination_name === target.name)
}
export const InvoicesForAccount = (target: Account, invoices: Invoice[]) => {
    return invoices.filter((invoice) => 
        invoice.origin_name === target.name ||
        invoice.destination_name === target.name
    )
}

export const BalanceAtDate = (target: Account, invoices: Invoice[], date: Date) => {
    return invoices.filter((invoice) => invoice.due <= date).reduce<number>((sum,invoice) => {
        if (invoice.destination_name === target.name) return sum + invoice.amount;
        if (invoice.origin_name === target.name) return sum - invoice.amount;
        return sum;
    }, 0)
}

export const AvgTotalCashflow = (target: Account, invoices: Invoice[]) =>{
    return TotalCashFlow(target,invoices) / invoices.length
}
export const AvgTotalCashflowForPeriod = (target: Account, invoices: Invoice[], date: Date) => {
    return BalanceAtDate(target,invoices,date) / invoices.length
}