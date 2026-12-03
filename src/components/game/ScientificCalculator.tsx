import { useState, useEffect, useRef, useCallback } from "react";
import { Calculator, X, Delete, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

// --- Mathematical Evaluation Helper ---
function factorial(n: number): number {
  if (n < 0 || !Number.isInteger(n)) return NaN;
  if (n === 0 || n === 1) return 1;
  if (n > 170) return Infinity; // JS Number limit
  let res = 1;
  for (let i = 2; i <= n; i++) res *= i;
  return res;
}

function evaluateMath(expression: string, isDegree: boolean): number {
  let expr = expression
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/−/g, "-")
    .replace(/π/g, `${Math.PI}`)
    .replace(/\be\b/g, `${Math.E}`);

  // Replace functions
  expr = expr.replace(/sin\(([^)]+)\)/g, (_, val) => {
    const num = evaluateMath(val, isDegree);
    const rad = isDegree ? (num * Math.PI) / 180 : num;
    return `${Math.sin(rad)}`;
  });
  expr = expr.replace(/cos\(([^)]+)\)/g, (_, val) => {
    const num = evaluateMath(val, isDegree);
    const rad = isDegree ? (num * Math.PI) / 180 : num;
    return `${Math.cos(rad)}`;
  });
  expr = expr.replace(/tan\(([^)]+)\)/g, (_, val) => {
    const num = evaluateMath(val, isDegree);
    const rad = isDegree ? (num * Math.PI) / 180 : num;
    return `${Math.tan(rad)}`;
  });
  expr = expr.replace(/asin\(([^)]+)\)/g, (_, val) => {
    const num = evaluateMath(val, isDegree);
    const res = Math.asin(num);
    return `${isDegree ? (res * 180) / Math.PI : res}`;
  });
  expr = expr.replace(/acos\(([^)]+)\)/g, (_, val) => {
    const num = evaluateMath(val, isDegree);
    const res = Math.acos(num);
    return `${isDegree ? (res * 180) / Math.PI : res}`;
  });
  expr = expr.replace(/atan\(([^)]+)\)/g, (_, val) => {
    const num = evaluateMath(val, isDegree);
    const res = Math.atan(num);
    return `${isDegree ? (res * 180) / Math.PI : res}`;
  });
  expr = expr.replace(/log\(([^)]+)\)/g, (_, val) => `${Math.log10(evaluateMath(val, isDegree))}`);
  expr = expr.replace(/ln\(([^)]+)\)/g, (_, val) => `${Math.log(evaluateMath(val, isDegree))}`);
  expr = expr.replace(/sqrt\(([^)]+)\)/g, (_, val) => `${Math.sqrt(evaluateMath(val, isDegree))}`);
  expr = expr.replace(/abs\(([^)]+)\)/g, (_, val) => `${Math.abs(evaluateMath(val, isDegree))}`);
  expr = expr.replace(/fact\(([^)]+)\)/g, (_, val) => `${factorial(evaluateMath(val, isDegree))}`);
  expr = expr.replace(/\^/g, "**");

  // Validate only allowed characters before evaluation
  if (!/^[0-9+\-*/().\s*eE]+$/.test(expr)) {
    throw new Error("Invalid format");
  }

  // Safe Function evaluation
  // eslint-disable-next-line @typescript-eslint/no-implied-eval
  const result = new Function(`return (${expr})`)();
  if (typeof result !== "number" || isNaN(result)) throw new Error("Calculation error");
  return result;
}

export function ScientificCalculator() {
  const [isOpen, setIsOpen] = useState(false);
  const [isDegree, setIsDegree] = useState(true);
  const [display, setDisplay] = useState("0");
  const [formula, setFormula] = useState("");
  const [memory, setMemory] = useState<number | null>(null);
  const [isNewNumber, setIsNewNumber] = useState(true);

  // --- Movable Button Positioning State ---
  const [pos, setPos] = useState({ x: 20, y: 120 }); // offset from bottom-right initially
  const [mounted, setMounted] = useState(false);
  const isDragging = useRef(false);
  const dragStart = useRef({ x: 0, y: 0, startX: 0, startY: 0 });
  const btnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    // Position button at bottom-right of viewport initially
    if (typeof window !== "undefined") {
      setPos({
        x: Math.max(16, window.innerWidth - 76),
        y: Math.max(16, window.innerHeight - 150),
      });
      setMounted(true);
    }
  }, []);

  // Window resize protection to prevent button getting lost off-screen
  useEffect(() => {
    const handleResize = () => {
      setPos((p) => ({
        x: Math.min(p.x, window.innerWidth - 64),
        y: Math.min(p.y, window.innerHeight - 64),
      }));
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // --- Pointer Drag Handlers ---
  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    isDragging.current = false;
    dragStart.current = {
      x: e.clientX,
      y: e.clientY,
      startX: pos.x,
      startY: pos.y,
    };
    if (btnRef.current) {
      btnRef.current.setPointerCapture(e.pointerId);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const dx = e.clientX - dragStart.current.x;
    const dy = e.clientY - dragStart.current.y;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      isDragging.current = true;
    }
    if (isDragging.current) {
      const newX = Math.max(10, Math.min(window.innerWidth - 68, dragStart.current.startX + dx));
      const newY = Math.max(10, Math.min(window.innerHeight - 68, dragStart.current.startY + dy));
      setPos({ x: newX, y: newY });
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (btnRef.current && btnRef.current.hasPointerCapture(e.pointerId)) {
      btnRef.current.releasePointerCapture(e.pointerId);
    }
    // If not dragged, treat as click to open/close
    if (!isDragging.current) {
      setIsOpen((prev) => !prev);
    }
  };

  // --- Calculator Operations ---
  const handleDigit = (digit: string) => {
    if (display === "Error" || isNewNumber) {
      setDisplay(digit);
      setIsNewNumber(false);
    } else {
      setDisplay(display === "0" ? digit : display + digit);
    }
  };

  const handleDecimal = () => {
    if (display === "Error" || isNewNumber) {
      setDisplay("0.");
      setIsNewNumber(false);
    } else if (!display.includes(".")) {
      setDisplay(display + ".");
    }
  };

  const handleOperator = (op: string) => {
    if (display === "Error") return;
    setFormula((prev) => (prev ? `${prev} ${display} ${op}` : `${display} ${op}`));
    setIsNewNumber(true);
  };

  const handleFunction = (fn: string) => {
    if (display === "Error") return;
    const currentVal = parseFloat(display);
    if (isNaN(currentVal)) return;

    try {
      let res: number;
      switch (fn) {
        case "sin": {
          const rad = isDegree ? (currentVal * Math.PI) / 180 : currentVal;
          res = Math.sin(rad);
          break;
        }
        case "cos": {
          const rad = isDegree ? (currentVal * Math.PI) / 180 : currentVal;
          res = Math.cos(rad);
          break;
        }
        case "tan": {
          const rad = isDegree ? (currentVal * Math.PI) / 180 : currentVal;
          res = Math.tan(rad);
          break;
        }
        case "asin": {
          const rad = Math.asin(currentVal);
          res = isDegree ? (rad * 180) / Math.PI : rad;
          break;
        }
        case "acos": {
          const rad = Math.acos(currentVal);
          res = isDegree ? (rad * 180) / Math.PI : rad;
          break;
        }
        case "atan": {
          const rad = Math.atan(currentVal);
          res = isDegree ? (rad * 180) / Math.PI : rad;
          break;
        }
        case "sqrt":
          res = Math.sqrt(currentVal);
          break;
        case "sqr":
          res = Math.pow(currentVal, 2);
          break;
        case "cube":
          res = Math.pow(currentVal, 3);
          break;
        case "inv":
          res = 1 / currentVal;
          break;
        case "log":
          res = Math.log10(currentVal);
          break;
        case "ln":
          res = Math.log(currentVal);
          break;
        case "exp":
          res = Math.exp(currentVal);
          break;
        case "fact":
          res = factorial(currentVal);
          break;
        case "abs":
          res = Math.abs(currentVal);
          break;
        case "neg":
          res = -currentVal;
          break;
        case "percent":
          res = currentVal / 100;
          break;
        default:
          return;
      }
      if (isNaN(res) || !isFinite(res)) {
        setDisplay("Error");
      } else {
        const rounded = Number(res.toPrecision(10)).toString();
        setDisplay(rounded);
      }
      setIsNewNumber(true);
    } catch {
      setDisplay("Error");
    }
  };

  const handleConstant = (c: "pi" | "e") => {
    const val = c === "pi" ? Math.PI : Math.E;
    setDisplay(Number(val.toPrecision(8)).toString());
    setIsNewNumber(true);
  };

  const handleBackspace = () => {
    if (display === "Error" || isNewNumber) {
      setDisplay("0");
      setIsNewNumber(true);
    } else {
      const next = display.slice(0, -1);
      setDisplay(next.length === 0 ? "0" : next);
    }
  };

  const handleClear = () => {
    setDisplay("0");
    setIsNewNumber(true);
  };

  const handleAllClear = () => {
    setDisplay("0");
    setFormula("");
    setIsNewNumber(true);
  };

  const handleEquals = useCallback(() => {
    if (display === "Error") return;
    try {
      const fullExpression = formula ? `${formula} ${display}` : display;
      const result = evaluateMath(fullExpression, isDegree);
      if (isNaN(result) || !isFinite(result)) {
        setDisplay("Error");
      } else {
        const rounded = Number(result.toPrecision(10)).toString();
        setDisplay(rounded);
        setFormula("");
      }
      setIsNewNumber(true);
    } catch {
      setDisplay("Error");
    }
  }, [display, formula, isDegree]);

  // Memory handlers
  const handleMemory = (action: "MC" | "MR" | "M+" | "M-") => {
    const current = parseFloat(display);
    switch (action) {
      case "MC":
        setMemory(null);
        break;
      case "MR":
        if (memory !== null) {
          setDisplay(memory.toString());
          setIsNewNumber(true);
        }
        break;
      case "M+":
        if (!isNaN(current)) {
          setMemory((prev) => (prev ?? 0) + current);
          setIsNewNumber(true);
        }
        break;
      case "M-":
        if (!isNaN(current)) {
          setMemory((prev) => (prev ?? 0) - current);
          setIsNewNumber(true);
        }
        break;
    }
  };

  if (!mounted) return null;

  return (
    <>
      {/* --- Movable Floating Trigger Button --- */}
      <button
        ref={btnRef}
        type="button"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        style={{
          position: "fixed",
          left: `${pos.x}px`,
          top: `${pos.y}px`,
          touchAction: "none",
        }}
        className={cn(
          "z-40 flex size-14 cursor-grab items-center justify-center rounded-2xl border-2 border-primary/40 bg-card/95 text-primary shadow-xl backdrop-blur-md transition-shadow active:cursor-grabbing hover:scale-105 active:scale-95",
          isOpen && "ring-2 ring-primary bg-primary text-primary-foreground",
        )}
        title="Draggable Calculator (Click to open, hold to drag)"
        aria-label="Open Scientific Calculator"
      >
        <Calculator className="size-6" />
        <span className="absolute -top-1.5 -right-1.5 flex size-4 items-center justify-center rounded-full bg-primary text-[9px] font-bold text-primary-foreground">
          fx
        </span>
      </button>

      {/* --- Scientific Calculator Popup Modal --- */}
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3 backdrop-blur-[2px] animate-in fade-in"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsOpen(false);
          }}
        >
          <div className="surface-card w-full max-w-[360px] overflow-hidden rounded-2xl border border-border/80 bg-card shadow-2xl animate-in zoom-in-95 sm:max-w-[400px]">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border/50 bg-muted/40 px-3.5 py-2.5">
              <div className="flex items-center gap-2">
                <Calculator className="size-4 text-primary" />
                <span className="text-xs font-bold tracking-wide uppercase text-foreground">
                  Scientific Calculator
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setIsDegree(!isDegree)}
                  className="rounded-md border border-border px-1.5 py-0.5 text-[10px] font-bold uppercase transition-colors hover:bg-muted text-muted-foreground"
                >
                  {isDegree ? "DEG" : "RAD"}
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="rounded-lg p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  aria-label="Close Calculator"
                >
                  <X className="size-4" />
                </button>
              </div>
            </div>

            {/* Display screen */}
            <div className="border-b border-border/40 bg-muted/20 p-3 text-right font-mono">
              <div className="h-4 truncate text-xs text-muted-foreground">
                {formula || "\u00A0"}
              </div>
              <div className="truncate text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                {display}
              </div>
              {memory !== null && (
                <div className="text-[10px] font-semibold text-primary">M = {memory}</div>
              )}
            </div>

            {/* Keypad Grid */}
            <div className="grid grid-cols-5 gap-1 p-2 text-xs font-semibold">
              {/* Row 1: Memory & Clear */}
              <CalcBtn onClick={() => handleMemory("MC")} variant="muted">MC</CalcBtn>
              <CalcBtn onClick={() => handleMemory("MR")} variant="muted">MR</CalcBtn>
              <CalcBtn onClick={() => handleMemory("M+")} variant="muted">M+</CalcBtn>
              <CalcBtn onClick={handleClear} variant="danger">C</CalcBtn>
              <CalcBtn onClick={handleAllClear} variant="danger">AC</CalcBtn>

              {/* Row 2: Trig & Constants */}
              <CalcBtn onClick={() => handleFunction("sin")} variant="func">sin</CalcBtn>
              <CalcBtn onClick={() => handleFunction("cos")} variant="func">cos</CalcBtn>
              <CalcBtn onClick={() => handleFunction("tan")} variant="func">tan</CalcBtn>
              <CalcBtn onClick={() => handleConstant("pi")} variant="func">π</CalcBtn>
              <CalcBtn onClick={() => handleBackspace()} variant="muted">
                <Delete className="size-3.5 mx-auto" />
              </CalcBtn>

              {/* Row 3: Inverse Trig & Powers */}
              <CalcBtn onClick={() => handleFunction("asin")} variant="func">sin⁻¹</CalcBtn>
              <CalcBtn onClick={() => handleFunction("acos")} variant="func">cos⁻¹</CalcBtn>
              <CalcBtn onClick={() => handleFunction("atan")} variant="func">tan⁻¹</CalcBtn>
              <CalcBtn onClick={() => handleConstant("e")} variant="func">e</CalcBtn>
              <CalcBtn onClick={() => handleOperator("÷")} variant="op">÷</CalcBtn>

              {/* Row 4: Math functions */}
              <CalcBtn onClick={() => handleFunction("sqrt")} variant="func">√</CalcBtn>
              <CalcBtn onClick={() => handleFunction("sqr")} variant="func">x²</CalcBtn>
              <CalcBtn onClick={() => handleOperator("^")} variant="func">xʸ</CalcBtn>
              <CalcBtn onClick={() => handleFunction("fact")} variant="func">n!</CalcBtn>
              <CalcBtn onClick={() => handleOperator("×")} variant="op">×</CalcBtn>

              {/* Row 5: Logs & Numbers 7,8,9 */}
              <CalcBtn onClick={() => handleFunction("log")} variant="func">log</CalcBtn>
              <CalcBtn onClick={() => handleDigit("7")} variant="num">7</CalcBtn>
              <CalcBtn onClick={() => handleDigit("8")} variant="num">8</CalcBtn>
              <CalcBtn onClick={() => handleDigit("9")} variant="num">9</CalcBtn>
              <CalcBtn onClick={() => handleOperator("−")} variant="op">−</CalcBtn>

              {/* Row 6: Natural log & Numbers 4,5,6 */}
              <CalcBtn onClick={() => handleFunction("ln")} variant="func">ln</CalcBtn>
              <CalcBtn onClick={() => handleDigit("4")} variant="num">4</CalcBtn>
              <CalcBtn onClick={() => handleDigit("5")} variant="num">5</CalcBtn>
              <CalcBtn onClick={() => handleDigit("6")} variant="num">6</CalcBtn>
              <CalcBtn onClick={() => handleOperator("+")} variant="op">+</CalcBtn>

              {/* Row 7: Reciprocal & Numbers 1,2,3 */}
              <CalcBtn onClick={() => handleFunction("inv")} variant="func">1/x</CalcBtn>
              <CalcBtn onClick={() => handleDigit("1")} variant="num">1</CalcBtn>
              <CalcBtn onClick={() => handleDigit("2")} variant="num">2</CalcBtn>
              <CalcBtn onClick={() => handleDigit("3")} variant="num">3</CalcBtn>
              <CalcBtn onClick={() => handleFunction("percent")} variant="op">%</CalcBtn>

              {/* Row 8: Negation, Zero, Decimal, Equals */}
              <CalcBtn onClick={() => handleFunction("neg")} variant="func">±</CalcBtn>
              <CalcBtn onClick={() => handleDigit("0")} variant="num" className="col-span-1">0</CalcBtn>
              <CalcBtn onClick={handleDecimal} variant="num">.</CalcBtn>
              <CalcBtn onClick={handleEquals} variant="primary" className="col-span-2">=</CalcBtn>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function CalcBtn({
  children,
  onClick,
  variant = "num",
  className,
}: {
  children: React.ReactNode;
  onClick: () => void;
  variant?: "num" | "op" | "func" | "muted" | "danger" | "primary";
  className?: string;
}) {
  const variantStyles = {
    num: "bg-muted/60 text-foreground hover:bg-muted active:scale-95",
    op: "bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20 active:scale-95",
    func: "bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground active:scale-95",
    muted: "bg-muted/80 text-muted-foreground hover:bg-muted hover:text-foreground active:scale-95",
    danger: "bg-destructive/10 text-destructive hover:bg-destructive/20 active:scale-95",
    primary: "bg-primary text-primary-foreground font-bold hover:bg-primary/90 active:scale-95 shadow-sm",
  };

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex h-9 items-center justify-center rounded-lg font-medium transition-all select-none",
        variantStyles[variant],
        className,
      )}
    >
      {children}
    </button>
  );
}
