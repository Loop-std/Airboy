import Image from "next/image";

type LogoProps = {
  className?: string;
  priority?: boolean;
};

export function Logo({ className = "h-12 w-auto", priority = false }: LogoProps) {
  return (
    <Image
      src="/brand/mrairboy-logo-header.png"
      alt="MrAirboy"
      width={300}
      height={208}
      priority={priority}
      className={className}
    />
  );
}
