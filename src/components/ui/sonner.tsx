import { Toaster as Sonner } from "sonner";

type ToasterProps = React.ComponentProps<typeof Sonner>;

/** White notification cards; success/error accents come from `notifySuccess`/`notifyError`. */
const Toaster = (props: ToasterProps) => (
  <Sonner
    position="top-right"
    duration={4000}
    toastOptions={{
      classNames: {
        toast: "rounded-lg border border-slate-200 bg-white text-slate-900 text-sm",
        description: "text-slate-500",
        actionButton: "bg-stone-900 text-white",
        cancelButton: "bg-slate-100 text-slate-700",
      },
    }}
    {...props}
  />
);

export { Toaster };
