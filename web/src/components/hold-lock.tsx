import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { ChildIcon } from "./child-icon.js";

const holdFor = 1100;

/**
 * The door to the adult area. A tap is what a small child does, so a tap only
 * explains itself; holding opens. Keyboards and screen readers cannot hold, so
 * their press opens at once.
 */
export function HoldLock() {
  const navigate = useNavigate();
  const [isHeld, setHeld] = useState(false);
  const [hasHint, setHint] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  useEffect(() => {
    if (!hasHint) {
      return undefined;
    }
    const hide = window.setTimeout(() => setHint(false), 3200);
    return () => window.clearTimeout(hide);
  }, [hasHint]);

  const open = (): void => void navigate("/pendamping");
  const release = (): void => {
    window.clearTimeout(timer.current);
    setHeld(false);
  };

  return (
    <div className="hold-lock">
      <button
        aria-label="Area pendamping, tekan dan tahan"
        className={`round-button${isHeld ? " is-held" : ""}`}
        onClick={(event) => {
          if (event.detail === 0) {
            open();
          } else {
            setHint(true);
          }
        }}
        onContextMenu={(event) => event.preventDefault()}
        onPointerCancel={release}
        onPointerDown={(event) => {
          if (event.button !== 0) {
            return;
          }
          setHeld(true);
          timer.current = window.setTimeout(open, holdFor);
        }}
        onPointerLeave={release}
        onPointerUp={release}
        type="button"
      >
        <ChildIcon name="kunci" />
        <svg aria-hidden="true" className="hold-ring" focusable="false" viewBox="0 0 60 60">
          <circle cx="30" cy="30" pathLength="1" r="27" />
        </svg>
      </button>
      <p className="hold-hint" role="status">{hasHint ? "Pendamping: tekan dan tahan" : ""}</p>
    </div>
  );
}
