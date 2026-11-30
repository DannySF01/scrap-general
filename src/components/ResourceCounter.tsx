import { motion } from "framer-motion";
import { useEffect, useState } from "react";

export function ResourceCounter({
  label,
  value,
  style,
}: {
  label: string;
  value: number;
  style: string;
}) {
  const [pulseKey, setPulseKey] = useState(0);

  useEffect(() => {
    setPulseKey((prev) => prev + 1);
  }, [value]);

  return (
    <div>
      <span className="text-xs font-bold text-stone-400 uppercase tracking-widest leading-none">
        {label}
      </span>
      <motion.div
        key={pulseKey}
        initial={{ scale: 1 }}
        animate={
          pulseKey > 0
            ? {
                scale: [1, 1.05, 0.95, 1],
                x: [0, -0.1, 1, -0.1, 1, 0],
              }
            : {}
        }
        transition={{ duration: 0.25, ease: "easeInOut" }}
        className={`flex flex-col text-xs font-black ${style} tabular-nums`}
      >
        {value.toLocaleString()} {label}
      </motion.div>
    </div>
  );
}
