import { mascot } from '../assets';
import { useSound, type SoundName } from '../sound';
import { Confetti } from './Confetti';

/** A quick sticker over the screen after a choice: raccoon + one word. Gone in under a second. */
export function Reaction({ img, word, color, confetti }: { img: string; word: string; color: string; confetti?: boolean }) {
  // The raccoon's mood picks the sound: hiccup = glug, celebrating = kazoo, side-eye = crickets, sad = trombone.
  const sound: SoundName | null =
    img === mascot.hiccup ? 'glug' : img === mascot.celebrating ? 'fanfare' : img === mascot.sideEye ? 'crickets' : img === mascot.sad ? 'trombone' : null;
  useSound(sound);
  return (
    <div className="reaction" role="status">
      {confetti && <Confetti mode="burst" count={40} x={50} y={45} spread={1.4} />}
      <div className="reaction-card" style={{ background: color }}>
        <img src={img} alt="" />
        <span>{word}</span>
      </div>
    </div>
  );
}
