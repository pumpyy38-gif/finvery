import Image from "next/image";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Image
      src="/brand/logo.png"
      alt="Finvery"
      width={534}
      height={120}
      priority
      className={`h-[28px] w-auto sm:h-[32px] ${className}`}
    />
  );
}

export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <Image
      src="/brand/icon.png"
      alt="Finvery"
      width={size}
      height={size}
      className="rounded-[10px]"
      style={{ width: size, height: size }}
    />
  );
}
