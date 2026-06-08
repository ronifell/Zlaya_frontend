import Image from 'next/image';
import logo from '../../image/logo.png';

type Props = {
  size?: number;
  className?: string;
  alt?: string;
  priority?: boolean;
};

export function ZlayaLogo({
  size = 42,
  className = '',
  alt = 'Zlaya',
  priority = false,
}: Props) {
  return (
    <Image
      src={logo}
      alt={alt}
      width={size}
      height={size}
      priority={priority}
      className={`shrink-0 rounded-full object-cover ${className}`}
    />
  );
}
