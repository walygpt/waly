"use client"

import Image from "next/image"
import { useTheme } from "@/lib/theme-context"

interface LogoProps {
  width?: number
  height?: number
  className?: string
}

export function Logo({ width = 100, height = 28, className = "h-7 w-auto" }: LogoProps) {
  const { theme } = useTheme()
  const logoSrc = theme === "dark" ? "/logo-light.png" : "/logo-dark.png"

  return (
    <Image
      src={logoSrc}
      alt="WALY Logo"
      width={width}
      height={height}
      className={className}
      priority
    />
  )
}
