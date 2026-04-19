"use client"

import { ReactNode } from "react"

export const LinkButton=({children,onClick}:{children:ReactNode, onClick:()=>void})=>{
    return(
        <div className="px-4 py-2 hover:bg-slate-200 cursor-pointer" onClick={onClick}>
            {children}
        </div>
    )
}