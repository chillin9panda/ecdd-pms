import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
} from "lucide-react"
import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps } from "sonner"

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      icons={{
        success: <CircleCheckIcon className="size-4" />,
        info: <InfoIcon className="size-4" />,
        warning: <TriangleAlertIcon className="size-4" />,
        error: <OctagonXIcon className="size-4" />,
        loading: <Loader2Icon className="size-4 animate-spin" />,
      }}
      toastOptions={{
        classNames: {
          toast: "group toast group-[.toaster]:shadow-lg group-[.toaster]:border-border",
          description: "group-[.toast]:text-muted-foreground",
          actionButton: "group-[.toast]:bg-primary group-[.toast]:text-primary-foreground",
          cancelButton: "group-[.toast]:bg-muted group-[.toast]:text-muted-foreground",
          // Mapping specific data attributes to your theme colors
          success: "group-[.toast][data-type='success']:bg-emerald-50 group-[.toast][data-type='success']:text-emerald-900 group-[.toast][data-type='success']:border-emerald-200 dark:group-[.toast][data-type='success']:bg-emerald-950 dark:group-[.toast][data-type='success']:text-emerald-400 dark:group-[.toast][data-type='success']:border-emerald-800",
          error: "group-[.toast][data-type='error']:bg-destructive/10 group-[.toast][data-type='error']:text-destructive group-[.toast][data-type='error']:border-destructive/20",
          warning: "group-[.toast][data-type='warning']:bg-amber-50 group-[.toast][data-type='warning']:text-amber-900 group-[.toast][data-type='warning']:border-amber-200 dark:group-[.toast][data-type='warning']:bg-amber-950 dark:group-[.toast][data-type='warning']:text-amber-400 dark:group-[.toast][data-type='warning']:border-amber-900",
          info: "group-[.toast][data-type='info']:bg-blue-50 group-[.toast][data-type='info']:text-blue-900 group-[.toast][data-type='info']:border-blue-200 dark:group-[.toast][data-type='info']:bg-blue-950 dark:group-[.toast][data-type='info']:text-blue-400 dark:group-[.toast][data-type='info']:border-blue-900",
        },
      }}
      style={
        {
          "--normal-bg": "var(--background)",
          "--normal-text": "var(--foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius)",
        } as React.CSSProperties
      }
      {...props}
    />
  )
}

export { Toaster }
