import { GalleryVerticalEnd } from "lucide-react"

import { LoginForm } from "@/components/login-form"
import { AuthenticateForm } from "./services/api"
import React, { useState } from "react"
import { useNavigate } from "react-router"


type FormData = {
  username : string,
  password : string
}
export default function LoginPage() {

  const navidate = useNavigate();

  const [formData, setFormData] = useState<FormData>({
    username: "",
    password: ""
  })

  const handleChange = (e: React.ChangeEvent<HTMLFormElement>) => {
    const {name, value} = e.target
    
    setFormData(prev => ({
      ...prev,
      [name]:value,
    }))

    console.log(JSON.stringify(formData))
  }


  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <div className="flex flex-col gap-4 p-6 md:p-10">
        <div className="flex justify-center gap-2 md:justify-start">
          <a href="#" className="flex items-center gap-2 font-medium">
            <div className="bg-primary text-primary-foreground flex size-6 items-center justify-center rounded-md">
              <GalleryVerticalEnd className="size-4" />
            </div>
            Arya Mabna Tashkis Inc.
          </a>
        </div>
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-xs">
            <LoginForm onSubmit={(e)=> {
              e.preventDefault()
              console.log("This happened bruh")
              AuthenticateForm(formData.username,formData.password).then(() => {
                navidate("/")
              })
            }} onChange={handleChange}/>
          </div>
        </div>
      </div>
      <div className="bg-muted relative hidden lg:block">
        <img
          src="https://wallpaperaccess.com/full/4137801.png"
          alt="Image"
          className="absolute inset-0 h-full w-full object-cover dark:brightness-[0.2] dark:grayscale"
        />
      </div>
    </div>
  )
}
