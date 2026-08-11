import * as React from "react"
import { cn } from "@/lib/utils"

interface TooltipProviderProps {
  children: React.ReactNode
  delayDuration?: number
}

interface TooltipProps {
  children: React.ReactNode
  content?: React.ReactNode
  className?: string
}

interface TooltipContentProps {
  children: React.ReactNode
  className?: string
}

interface TooltipTriggerProps {
  children: React.ReactNode
  className?: string
  asChild?: boolean
}

function TooltipProvider({
  children,
  delayDuration = 0,
  ...props
}: TooltipProviderProps) {
  return (
    <div {...props}>
      {children}
    </div>
  )
}

function Tooltip({ children, content, className }: TooltipProps) {
  return (
    <div className={cn("relative group", className)}>
      {children}
      {content && (
        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-800 text-white text-sm rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
          {content}
        </div>
      )}
    </div>
  )
}

function TooltipContent({ children, className }: TooltipContentProps) {
  return (
    <div className={cn("bg-gray-800 text-white text-sm rounded px-2 py-1", className)}>
      {children}
    </div>
  )
}

function TooltipTrigger({ children, className, asChild = false }: TooltipTriggerProps) {
  if (asChild) {
    return <>{children}</>
  }
  
  return (
    <button className={cn("cursor-pointer", className)}>
      {children}
    </button>
  )
}

export { TooltipProvider, Tooltip, TooltipContent, TooltipTrigger }
