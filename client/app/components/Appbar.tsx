"use client"
import { useRouter } from "next/navigation"
import { LinkButton } from "./Button/LinkButton"
import { PrimaryButton } from "./Button/PrimaryButton"


export const Appbar=()=>{
    const router=useRouter()
    return <div className="flex border-b justify-between p-4">
            <div className="flex flex-col justify-center">
                Zapier
            </div>
            <div className="flex">
                <div className="pr-4">
                <LinkButton onClick={()=>{}}>Contact Sales</LinkButton>
                </div>
                <div className="pr-4">
            <LinkButton onClick={()=>{
                router.push("/login")
            }}>Login</LinkButton>
            </div>
           <PrimaryButton onClick={()=>{
            router.push("/sign")
           }}>Signup</PrimaryButton>
            </div>
        </div>
        
}