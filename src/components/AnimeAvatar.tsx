import { useState } from 'react';

interface AnimeAvatarProps {
  memberId: string;
  name?: string;
  gradient?: string;
  className?: string;
}

interface CharacterStyle {
  skin: string;
  hair: string;
  hairShadow: string;
  eye: string;
  outfit: string;
  accent: string;
  accessory: 'visor' | 'starclip' | 'headphones' | 'glasses' | 'headband' | 'catears';
}

const CHARACTERS: Record<string, CharacterStyle> = {
  mem_aarav: {
    skin: '#FCD9B6',
    hair: '#0F172A',
    hairShadow: '#1E293B',
    eye: '#22D3EE',
    outfit: '#0284C7',
    accent: '#22D3EE',
    accessory: 'visor',
  },
  mem_zoya: {
    skin: '#F5CBA7',
    hair: '#581C87',
    hairShadow: '#3B0764',
    eye: '#EC4899',
    outfit: '#9333EA',
    accent: '#F472B6',
    accessory: 'starclip',
  },
  mem_kabir: {
    skin: '#E5B88B',
    hair: '#064E3B',
    hairShadow: '#022C22',
    eye: '#A3E635',
    outfit: '#10B981',
    accent: '#A3E635',
    accessory: 'headphones',
  },
  mem_meera: {
    skin: '#F3C69F',
    hair: '#78350F',
    hairShadow: '#451A03',
    eye: '#F59E0B',
    outfit: '#EA580C',
    accent: '#FBBF24',
    accessory: 'glasses',
  },
  mem_rohan: {
    skin: '#F8D4B4',
    hair: '#7F1D1D',
    hairShadow: '#450A0A',
    eye: '#FB7185',
    outfit: '#E11D48',
    accent: '#FB7185',
    accessory: 'headband',
  },
  mem_ananya: {
    skin: '#FDE2C4',
    hair: '#312E81',
    hairShadow: '#1E1B4B',
    eye: '#818CF8',
    outfit: '#6366F1',
    accent: '#C084FC',
    accessory: 'catears',
  },
};

export function AnimeAvatar({
  memberId,
  name = 'Student',
  gradient = 'from-cyan-400 to-blue-500',
  className = 'h-8 w-8',
}: AnimeAvatarProps) {
  const [excited, setExcited] = useState(false);
  const char = CHARACTERS[memberId] ?? CHARACTERS.mem_aarav;

  const triggerReaction = (e: React.MouseEvent) => {
    e.stopPropagation();
    setExcited(true);
    setTimeout(() => setExcited(false), 750);
  };

  return (
    <span
      role="img"
      aria-label={`${name} anime avatar`}
      title={`Click ${name} to say hi!`}
      onClick={triggerReaction}
      className={`group/avatar relative inline-flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${gradient} p-[2px] cursor-pointer transition-transform duration-200 hover:scale-110 active:scale-95 ${
        excited ? 'scale-115 ring-2 ring-cyan-400/70' : ''
      } ${className}`}
    >
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full rounded-full bg-[#0F172A]/90 overflow-hidden"
      >
        {/* Shoulders / Outfit */}
        <path
          d="M12 64C12 51 21 46 32 46C43 46 52 51 52 64Z"
          fill={char.outfit}
        />
        <path d="M26 46L32 54L38 46" fill="#FFFFFF" fillOpacity="0.85" />

        {/* Back hair */}
        {char.accessory === 'starclip' || char.accessory === 'catears' || char.accessory === 'glasses' ? (
          <path
            d="M14 28C14 14 22 8 32 8C42 8 50 14 50 28V48C46 50 18 50 14 48V28Z"
            fill={char.hairShadow}
          />
        ) : null}

        {/* Neck & Face */}
        <rect x="27" y="39" width="10" height="10" rx="4" fill={char.skin} />
        <path
          d="M18 27C18 18 24 13 32 13C40 13 46 18 46 27C46 36 40 43 32 43C24 43 18 36 18 27Z"
          fill={char.skin}
        />

        {/* Blush */}
        <ellipse cx="22.5" cy="33" rx="2.8" ry="1.5" fill="#FB7185" fillOpacity="0.45" />
        <ellipse cx="41.5" cy="33" rx="2.8" ry="1.5" fill="#FB7185" fillOpacity="0.45" />

        {/* Anime Eyes (switch to happy ^ ^ on click!) */}
        {excited ? (
          <>
            <path
              d="M21 29C22.5 26 25.5 26 27 29"
              stroke="#0F172A"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M37 29C38.5 26 41.5 26 43 29"
              stroke="#0F172A"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </>
        ) : (
          <>
            {/* Left Eye */}
            <ellipse cx="24.5" cy="29" rx="3.2" ry="3.8" fill="#FFFFFF" />
            <ellipse cx="24.8" cy="29.3" rx="2.2" ry="2.8" fill={char.eye} />
            <circle cx="24.8" cy="29.5" r="1.1" fill="#090D16" />
            <circle cx="25.7" cy="27.8" r="0.9" fill="#FFFFFF" />

            {/* Right Eye */}
            <ellipse cx="39.5" cy="29" rx="3.2" ry="3.8" fill="#FFFFFF" />
            <ellipse cx="39.2" cy="29.3" rx="2.2" ry="2.8" fill={char.eye} />
            <circle cx="39.2" cy="29.5" r="1.1" fill="#090D16" />
            <circle cx="40.1" cy="27.8" r="0.9" fill="#FFFFFF" />
          </>
        )}

        {/* Mouth */}
        {excited ? (
          <path
            d="M28 35.5C29.5 39 34.5 39 36 35.5Z"
            fill="#FB7185"
            stroke="#0F172A"
            strokeWidth="1.2"
          />
        ) : (
          <path
            d="M29 36C30.5 37.8 33.5 37.8 35 36"
            stroke="#0F172A"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        )}

        {/* Front Anime Hair / Bangs */}
        <path
          d="M16 27C16 14 23 8 32 8C41 8 48 14 48 27C46 21 43 18 39 22C36 17 33 17 30 23C27 17 22 18 16 27Z"
          fill={char.hair}
        />

        {/* Character-specific Anime Accessories */}
        {char.accessory === 'visor' && (
          <rect
            x="19"
            y="25"
            width="26"
            height="7"
            rx="3"
            fill={char.accent}
            fillOpacity="0.28"
            stroke={char.accent}
            strokeWidth="1.5"
          />
        )}
        {char.accessory === 'starclip' && (
          <path
            d="M42 14L43.5 17.5L47 18L44.2 20.5L45 24L42 22L39 24L39.8 20.5L37 18L40.5 17.5L42 14Z"
            fill={char.accent}
          />
        )}
        {char.accessory === 'headphones' && (
          <>
            <path
              d="M15 28C15 15 22 9 32 9C42 9 49 15 49 28"
              stroke={char.accent}
              strokeWidth="3"
              strokeLinecap="round"
            />
            <rect x="12" y="25" width="5" height="10" rx="2.5" fill={char.accent} />
            <rect x="47" y="25" width="5" height="10" rx="2.5" fill={char.accent} />
          </>
        )}
        {char.accessory === 'glasses' && (
          <>
            <circle cx="24.5" cy="29" r="5" stroke={char.accent} strokeWidth="1.6" />
            <circle cx="39.5" cy="29" r="5" stroke={char.accent} strokeWidth="1.6" />
            <line x1="29.5" y1="29" x2="34.5" y2="29" stroke={char.accent} strokeWidth="1.6" />
          </>
        )}
        {char.accessory === 'headband' && (
          <path
            d="M17 19C22 15 42 15 47 19"
            stroke={char.accent}
            strokeWidth="3"
            strokeLinecap="round"
          />
        )}
        {char.accessory === 'catears' && (
          <>
            <path d="M18 16L21 7L27 13Z" fill={char.hair} stroke={char.accent} strokeWidth="1.4" />
            <path d="M46 16L43 7L37 13Z" fill={char.hair} stroke={char.accent} strokeWidth="1.4" />
          </>
        )}

        {/* Click sparkle burst */}
        {excited && (
          <g>
            <circle cx="13" cy="14" r="2" fill="#A3E635" />
            <circle cx="51" cy="14" r="2" fill="#22D3EE" />
            <circle cx="53" cy="36" r="1.5" fill="#F472B6" />
          </g>
        )}
      </svg>
    </span>
  );
}
