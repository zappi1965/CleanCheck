import { clsx } from "clsx";

export function PhoneFrame({ children, className = "", dark = false }: { children: React.ReactNode; className?: string; dark?: boolean }) {
  return (
    <div className={clsx("phone-stage", className)}>
      <div className={clsx("phone-shell", dark && "phone-shell-dark")}>
        <div className="phone-side-button phone-side-button-left" />
        <div className="phone-side-button phone-side-button-right" />
        <div className="phone-dynamic-island"><span className="phone-camera-dot" /></div>
        <div className="phone-screen">{children}</div>
        <div className="phone-home-indicator" />
      </div>
    </div>
  );
}

export function AppViewport({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={clsx("mobile-app-canvas", className)}>{children}</div>;
}

export function BrowserFrame({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={clsx("browser-frame", className)}>
      <div className="browser-chrome">
        <div className="flex gap-1.5"><span className="h-3 w-3 rounded-full bg-rose-300" /><span className="h-3 w-3 rounded-full bg-amber-300" /><span className="h-3 w-3 rounded-full bg-emerald-300" /></div>
        <div className="browser-url">app.cleancheck.local</div>
        <div className="h-3 w-16 rounded-full bg-slate-200" />
      </div>
      <div className="browser-content">{children}</div>
    </div>
  );
}
