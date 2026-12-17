import Image from "next/image";

export function HigsfieldLogo({ className, priority = false }: { className: string; priority?: boolean }) {
  const light = className.includes("invert");
  return (
    <span className={`flex items-center gap-[5%] ${className.replace("invert", "")}`}
      style={{ containerType: "inline-size", color: light ? "white" : "#141219" }}>
      <Image src="/higsfield.png" alt="" width={512} height={512}
        className="w-[23%] rounded-[24%]" priority={priority} unoptimized />
      <span className="text-[16cqw] font-bold leading-none tracking-[-0.055em]">Higsfield</span>
    </span>
  );
}
