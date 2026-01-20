import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import * as api from "@/services/api"
import { Button } from "./components/ui/button"
import { Input } from "./components/ui/input";
import { DatePicker } from "./components/ui/date-picker";
import { ContextMenuTrigger, ContextMenu, ContextMenuItem, ContextMenuContent } from "./components/ui/context-menu";
import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";

import Analysis from "./Analysis";





type InvoiceForm = {
  origin : string,
  destination : string,
  amount : number
}
export default function Invoice() {
    const navigate = useNavigate();

    const [invoiceFormData, setInvoiceFormData] = useState<InvoiceForm>({
    origin:"",
    destination:"",
    amount:0
    });

    const [issuedDatePickerOpen, setissuedDatePickerOpen] = useState(false);
    const [issuedDatePickerDate, setissuedDatePickerDate] = useState<Date | undefined>(undefined);

    const [dueDatePickerOpen, setdueDatePickerOpen] = useState(false); 
    const [dueDatePickerDate, setdueDatePickerDate] = useState<Date | undefined>(undefined);

    const [invoices, setInvoices] = useState<api.Invoice[] | null>(null);

    const tableRef = useRef<HTMLTableElement>(null);
    const menuRef = useRef<HTMLDivElement>(null);
    const calendarRef = useRef<HTMLDivElement>(null);
    const [selected, setSelected] = useState<Set<number>>(new Set());

    const toggleSelect = (id: number) => {
        setSelected(prev => {
            const next = new Set(prev);

            if (next.has(id)){
                next.delete(id);
            }
            else{
                next.add(id);
            }

            return next;
        });
    }



  const handleInvoiceFormDataChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    setInvoiceFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  }
  const postInvoiceData = () => {

    const isDate = (value : Date | undefined) => {
      return value instanceof Date; //instancof checks if value is Date, if so return true [vice versa]
    }

    if (isDate(issuedDatePickerDate) && isDate(dueDatePickerDate)){
      const invoice_post : api.Invoice = {
        id: 0, //this is only because i dont wanna make another DTO, this id is not even used in the post method.,
        origin_name: invoiceFormData.origin,
        destination_name: invoiceFormData.destination,
        amount: invoiceFormData.amount,
        issued: issuedDatePickerDate,
        due: dueDatePickerDate,
      }

      const accounts = api.GetAccountsFromLocalStorage(); //doesn't ask for the account from backend everytime

     api.PostInvoice(invoice_post, accounts)
    }
  }

  const deleteSelectedInvoices = () => {
    const selected_array = Array.from(selected);
    const promises = selected_array.map((id) => { //will run and collect all promises of delete request
        api.DeleteInvoice(id)
    })
    Promise.all(promises).then(() => { //will refresh ui asap when all invoices are deleted
        api.GetInvoices().then((invoice_array) => {
                //console.log(invoice_array);
                setInvoices(invoice_array);
            })
    })
  }

  useEffect(()=>{
    //console.log("i will check auth now")
    api.CheckAuth().then((res) => {
        //console.log(res)
        if (res) {
            api.GetAccounts();
            api.GetInvoices().then((invoice_array) => {
                //console.log(invoice_array);
                setInvoices(invoice_array);
            })
        }
        else {
            navigate("/login")
        }
    })

    const intervalId = setInterval(() => { // this will fetch the backend for new invoices & accounts every 2 second
        api.GetAccounts();
        api.GetInvoices().then((invoice_array) => {
                //console.log(invoice_array);
                setInvoices(invoice_array);
            })
    }, 5000);

    const handleClickOutside = (e: MouseEvent) => {
        if (e.button !==0) return; // return if it is not left click
        if(menuRef.current && menuRef.current.contains(e.target as Node)) return; //return if click is in the context menu

        if (tableRef.current && !tableRef.current.contains(e.target as Node)){
            setSelected(new Set());
        }
    }

        document.addEventListener("mousedown", handleClickOutside);

    return () => {
        clearInterval(intervalId);
        document.removeEventListener("mousedown", handleClickOutside);
    }
  },[])

  return (
    <div>
        <ContextMenu>
            <ContextMenuTrigger>
                <div>
                    <div className="min-h-100 flex justify-center select-none">
                        {/* Wrapper controls width */}
                        <div className="w-full max-w-5xl mx-auto p-4">
                        <div className="overflow-x-auto rounded-md border">
                        <Table ref={tableRef}>
                            <TableHeader>
                            <TableRow className="bg-gray-200 hover:bg-gray-400">
                                <TableHead className="text-center">Id</TableHead>
                                <TableHead className="text-center">Origin</TableHead>
                                <TableHead className="text-center">Destination</TableHead>
                                <TableHead className="text-center">Amount</TableHead>
                                <TableHead className="text-center">Issued</TableHead>
                                <TableHead className="text-center">Due</TableHead>
                            </TableRow>
                            </TableHeader>
                            <TableBody>
                                
                                <TableRow>
                                    <TableCell className="text-center"> 
                                    <Button className="text-center" onClick={postInvoiceData}> Add </Button>
                                    </TableCell>
                                    <TableCell className="text-center"> 
                                    <Input className="text-center" placeholder="origin" name="origin" onChange={handleInvoiceFormDataChange}></Input>
                                    </TableCell>
                                    <TableCell className="text-center"> 
                                    <Input className="text-center" placeholder="destination" name="destination" onChange={handleInvoiceFormDataChange}></Input>
                                    </TableCell>
                                    <TableCell className="text-center"> 
                                    <Input className="text-center" placeholder="amount" type="number" min="0" name="amount" onChange={handleInvoiceFormDataChange}></Input>
                                    </TableCell>
                                    <TableCell className="text-center"> 
                                    <DatePicker calendarRef={calendarRef} open={issuedDatePickerOpen} setOpen={setissuedDatePickerOpen} date={issuedDatePickerDate} setDate={setissuedDatePickerDate}/>
                                    </TableCell>
                                    <TableCell className="text-center"> 
                                    <DatePicker calendarRef={calendarRef} open={dueDatePickerOpen} setOpen={setdueDatePickerOpen} date={dueDatePickerDate} setDate={setdueDatePickerDate}/>
                                    </TableCell>
                                    
                                </TableRow>


                                {invoices && <InvoiceTableRow invoices={invoices} selected={selected} toggleSelect={toggleSelect}/> } {/* conditional loading to wait for INVOICE data to be fetched then displayed */}
                            </TableBody>
                        </Table>
                        </div>
                        </div>
                    </div>
                    <div className="flex justify-center">
                        <Button onClick={api.Authenticate}>Authenticate</Button>
                        <Button onClick={() => {
                        api.GetInvoices().then((invoice_array) => {
                            //console.log(invoice_array);
                            setInvoices(invoice_array)
                        })
                        }}>GetInvoices</Button>
                        <Button onClick={api.GetAccounts}>GetAccounts</Button>
                    </div>
                </div>
            </ContextMenuTrigger>
            <div ref={menuRef} onMouseDown={e => e.stopPropagation()}>
            <ContextMenuContent>
                {
                    selected.size > 0 ? <ContextMenuItem variant="destructive" onClick={deleteSelectedInvoices}>Delete</ContextMenuItem> : <ContextMenuItem disabled>no items selected</ContextMenuItem>
                }
            </ContextMenuContent>
            </div>
        </ContextMenu>
        <Analysis></Analysis>
    </div>
  )
}

type Props = {
 invoices : api.Invoice[],
 selected : Set<number>,
 toggleSelect : (id: number) => void
}
export const InvoiceTableRow = ({invoices, selected, toggleSelect}: Props) => {

  return (
    <>
      {invoices.map((invoice)=>(
        <TableRow key={invoice.id} className={selected.has(invoice.id) ? "bg-blue-400 hover:bg-blue-300" : ""} onClick={() => toggleSelect(invoice.id)}> 
            <TableCell className="text-center">{invoice.id}</TableCell>
            <TableCell className="text-center">{invoice.origin_name}</TableCell>
            <TableCell className="text-center">{invoice.destination_name}</TableCell>
            <TableCell className="text-center">{invoice.amount}</TableCell>
            <TableCell className="text-center">{invoice.issued.toString()}</TableCell>
            <TableCell className="text-center">{invoice.due.toString()}</TableCell>
        </TableRow>))}

        {/* The empty elemtns are used because the following code is only valid in jsx not as jsx itself.
            Note that because this is a table using divs will break it so empty elements must be used. */}
    </>    
  );
}