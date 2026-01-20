"use client"
import { ChevronDownIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

import { type Dispatch, type Ref, type SetStateAction } from "react"



type Props = {
    open : boolean,
    setOpen : Dispatch<SetStateAction<boolean>>,
    date : Date | undefined,
    setDate : Dispatch<SetStateAction<Date | undefined>>,
    calendarRef : Ref<HTMLDivElement>
}
export function DatePicker({open,setOpen,date,setDate, calendarRef} : Props) {
  return (
    <div ref={calendarRef} className="flex flex-col gap-3" onMouseDown={e => e.stopPropagation()}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            id="date"
            className="w-48 justify-between font-normal"
          >
            {date ? date.toLocaleDateString() : "Select date"}
            <ChevronDownIcon />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto overflow-hidden p-0" align="start">
          <Calendar
            mode="single"
            selected={date}
            captionLayout="dropdown"
            onSelect={(date) => {
              setDate(date)
              setOpen(false)
            }}
          />
        </PopoverContent>
      </Popover>
    </div>
  )
}
