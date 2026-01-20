import axios from "axios";
import { BACKEND_URL } from "./settings.api";
import * as z from "zod"



// export type InvoiceAPI = { // this has been commented as the backend now sends the invoices with their corrseponding account names 
//   id: number,
//   origin_id : number,
//   destination_id : number,
//   amount : number,
//   issued : Date,
//   due: Date
// }
export type Invoice = {
  id : number,
  origin_name : string,
  destination_name : string,
  amount : number,
  issued : Date,
  due : Date
}
export type InvoicePost = {
    origin_id : number,
    destination_id : number,
    amount: number,
    issued: string,
    due: string
}
export type Account = {
    id: number
    name : string
}
export type AccountPost = {
    name: string
}
export type User = {
    username : string,
    full_name: string,
    email : string
}
export type UserPost = {
    username: string,
    full_name: string,
    email: string,
    password: string
}


//Auth
export const AuthenticateForm = (username : string, password: string) : Promise<string> => {
    
    return axios.post(BACKEND_URL + "token_json",{
        username : username,
        password : password
    }).then((res) => {
        const data = res.data;
        //console.log(data.access_token);
        localStorage.setItem("token",data.access_token) //REMOVE FOR PRODUCTION
        return data
    })
}
export const Authenticate = () : Promise<string> => {
    const username = "root"
    const password = "root1234"
    
    return axios.post(BACKEND_URL + "token_json",{
        username : username,
        password : password
    }).then((res) => {
        const data = res.data;
        //console.log(data.access_token);
        localStorage.setItem("token",data.access_token) //REMOVE FOR PRODUCTION
        return data
    })
}
export const GetMe = () : Promise<User> => {
    return axios.get<User>(BACKEND_URL + "me", {
        headers:{
            Authorization: "Bearer " + localStorage.getItem("token")
        }
    }).then((res) => {
        //console.log(res);
        const data = res.data;
        //console.log(data);
        return data
    })
}
export const CheckAuth = () : Promise<boolean> => {
    return axios.get(BACKEND_URL + "me" , {
        headers:{
            Authorization: "Bearer " + localStorage.getItem("token")
        }
    }).then(() => {
        return true
    }).catch(() => {
        return false
    })
}



//Invoices 
export const GetInvoices = () : Promise<Invoice[]> => {

    return axios.get<Invoice[]>(BACKEND_URL + "invoices/", {
        headers :{
            Authorization: "Bearer " + localStorage.getItem("token")
        }
    }).then((res) => {
        //console.log(res.data);
         SetInvoicesToLocalStorage(res.data)
        return res.data
    })
}
export const  GetInvoice = (id : number) => {
    axios.get(BACKEND_URL + "invoice/" + id,{
        headers :{
            Authorization: "Bearer " + localStorage.getItem("token"),
        }
    }).then((res) => {
        const data = res.data;
        //console.log(data.invoice);
       
        return data.invoice;
    })
}
export const AccountMapper = (account_name : string, accounts : Account[]) : number => {

    const account = accounts.find(a => a.name === account_name)
    return account ? account.id : -1
}
export const PostInvoice = (invoice: Invoice , accounts : Account[]) : Promise<Invoice> => {

    const toAPIDate = (date : Date) => {
        
        const year = date.getFullYear().toString()
        const month = (date.getMonth() + 1).toString().padStart(2,"0");
        const day = date.getDate().toString().padStart(2,"0");

        return year + "-" + month + "-" + day
    }

    const invoice_post : InvoicePost = {
        amount : Number(invoice.amount),
        issued : toAPIDate(invoice.issued),
        due : toAPIDate(invoice.due),
        origin_id : AccountMapper(invoice.origin_name, accounts),
        destination_id : AccountMapper(invoice.destination_name, accounts)
    }

    //console.log(invoice_post);

    return axios.post(BACKEND_URL + "invoice/" , invoice_post, {
        headers:{
            Authorization: "Bearer " + localStorage.getItem("token")
        }
    }).then((res) => {
        return res.data // the post /invoice will return a db model of the invoice 
    })
}
export const DeleteInvoice = async (id : number) => {
    axios.delete(BACKEND_URL + "invoice/" + id,{
        headers :{
            Authorization: "Bearer " + localStorage.getItem("token"),
        }
    }).then((res) => {
        console.log(res);
    })
}

//User
export const GetUsers = () => {
    axios.get(BACKEND_URL + "users",{
        headers:{
            Authorization: "Bearer " + localStorage.getItem("token")
        }
    }).then((res) => {
        //console.log(res);
        const data = res.data;
        //console.log(data);
    })
}
export const GetUser = (username : string) => {
    axios.get(BACKEND_URL + "user/" + username, {
        headers:{
            Authorization: "Bearer " + localStorage.getItem("token")
        }
    }).then((res) => {
        //console.log(res);
        const data = res.data;
        //console.log(data);
    })
}
export const PostUser = (user: UserPost) => {
    axios.post(BACKEND_URL + "user",user,{
        headers:
        {
            Authorization: "Bearer " + localStorage.getItem("token")
        }
    }).then((res) => {
        //console.log(res);
    })
}
export const DeleteUser = (id : number) => {
    axios.delete(BACKEND_URL + "user/" + id,{
        headers:{
            Authorization: "Bearer " + localStorage.getItem("token")
        }
    }).then((res) => {
        //console.log(res);
    })
}

//Account
export const AccountSchema = z.object({
    id: z.number(),
    name : z.string()
})
export const AccountListSchema = z.array(AccountSchema);

export const GetAccountsFromLocalStorage = () : Account[] => {
    const accounts_string = localStorage.getItem("accounts")
    if (accounts_string) {
        try{
            return AccountListSchema.parse(JSON.parse(accounts_string)) 
        }
        catch(error){
            console.log(error);
            GetAccounts(); //TODO: maybe a pop up ?
        }
    }
    return []
} 
export const SetAccountsToLocalStorage = (accounts : Account[]) => {
    localStorage.setItem("accounts", JSON.stringify(accounts))
}

export const GetAccounts = () : Promise<Account[]> => {

    return axios.get<Account[]>(BACKEND_URL + "accounts", {
        headers :{
            Authorization: "Bearer " + localStorage.getItem("token")
        }
    }).then((res) => {
        //console.log(res);
        const data = res.data;
        SetAccountsToLocalStorage(data)
        return data
    })
}


export const InvoiceSchema = z.object({
    id: z.number(),
    origin_name : z.string(),
    destination_name : z.string(),
    amount : z.number(),
    issued: z.date(),
    due: z.date()

})
export const InvoiceListSchema = z.array(InvoiceSchema);

export const GetInvoicesFromLocalStorage = () : Invoice[] => {
    const invoices_string = localStorage.getItem("invoices")
    if (invoices_string) {
        try{
            const invoices_parsed = (JSON.parse(invoices_string)).map((invoice_raw) => { //i will change it bro relax jeez
                const invoice_parsed : Invoice = {
                    id: Number(invoice_raw.id),
                    origin_name : invoice_raw.origin_name,
                    destination_name :invoice_raw.destination_name,
                    amount : Number(invoice_raw.amount),
                    due : new Date(invoice_raw.due),
                    issued : new Date(invoice_raw.issued)
                }

                return invoice_parsed
            });
            return invoices_parsed
        }
        catch(error){
            console.log(error);
            GetInvoices(); //TODO: maybe a pop up ?
        }
    }
    return []
} 
export const SetInvoicesToLocalStorage = (invoices : Invoice[]) => {
    localStorage.setItem("invoices", JSON.stringify(invoices))
}