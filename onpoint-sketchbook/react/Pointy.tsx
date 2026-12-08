// <Pointy pose="idle" />  The sketchbook Pointy now renders the 3D character, the same renders the rest of the
// site uses (/media/pointy), so there is one Pointy everywhere. The old pose names still work.
const MAP = { idle: 'idle', think: 'think', 'point-pointer': 'pointr', 'sit-ballot': 'sit', 'wave-hello': 'wave' } as const;

export default function Pointy({ pose = 'idle', size = 220, className = '' }:
  { pose?: keyof typeof MAP; run?: boolean; wave?: boolean; size?: number; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/media/pointy/${MAP[pose]}.webp`} width={size} height={size} className={className} alt="Pointy, the On Point mascot" loading="lazy" decoding="async" />;
}
