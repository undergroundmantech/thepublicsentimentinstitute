"use client"

// Magic UI Number Ticker (MIT), adapted for On Point: the server render and the first paint carry the real value,
// so the number is right with scripts off and for reduced motion; the count runs from startValue on first view
// and from the old value to the new one whenever value changes (a filter or series change).
import { useEffect, useRef, type ComponentPropsWithoutRef } from "react"
import { useInView, useMotionValue, useSpring } from "framer-motion"

import { cn } from "@/app/lib/cn"

interface NumberTickerProps extends ComponentPropsWithoutRef<"span"> {
  value: number
  startValue?: number
  delay?: number
  decimalPlaces?: number
  /** show a plus sign on positive values */
  signed?: boolean
}

const fmt = (n: number, d: number, signed?: boolean) => {
  const s = Intl.NumberFormat("en-US", { minimumFractionDigits: d, maximumFractionDigits: d }).format(Number(n.toFixed(d)))
  return signed && n > 0 ? `+${s}` : s
}

export function NumberTicker({ value, startValue = 0, delay = 0, className, decimalPlaces = 0, signed, ...props }: NumberTickerProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const motionValue = useMotionValue(value)
  const springValue = useSpring(motionValue, { damping: 60, stiffness: 100 })
  const isInView = useInView(ref, { once: true, margin: "0px" })
  const started = useRef(false)
  const still = useRef(false)

  useEffect(() => {
    still.current = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false
  }, [])

  useEffect(() => {
    if (still.current) { if (ref.current) ref.current.textContent = fmt(value, decimalPlaces, signed); return }
    if (!isInView) return
    let timer: ReturnType<typeof setTimeout> | null = null
    if (!started.current) {
      started.current = true
      motionValue.jump(startValue); springValue.jump(startValue)
      if (ref.current) ref.current.textContent = fmt(startValue, decimalPlaces, signed)
      timer = setTimeout(() => motionValue.set(value), delay * 1000)
    } else motionValue.set(value)
    return () => { if (timer !== null) { clearTimeout(timer); motionValue.set(value) } }
  }, [motionValue, springValue, isInView, delay, value, startValue, decimalPlaces, signed])

  useEffect(() => springValue.on("change", (latest) => {
    if (ref.current) ref.current.textContent = fmt(latest, decimalPlaces, signed)
  }), [springValue, decimalPlaces, signed])

  return (
    <span ref={ref} className={cn("inline-block tabular-nums", className)} {...props}>
      {fmt(value, decimalPlaces, signed)}
    </span>
  )
}
