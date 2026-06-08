import mobileBg from '../../image/mobile.png';
import pcBg from '../../image/PC.png';

/**
 * Chat background for the conversation area below the header.
 * mobile.png on small screens, PC.png on desktop (md+).
 */
export function DreamScene() {
  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 bg-cover bg-center bg-no-repeat md:hidden"
        style={{ backgroundImage: `url(${mobileBg.src})` }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 hidden bg-cover bg-center bg-no-repeat md:block"
        style={{ backgroundImage: `url(${pcBg.src})` }}
      />
    </>
  );
}
