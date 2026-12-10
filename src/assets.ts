// Raccoon moods (see "Mascot moods" in docs/PLAN.md).
import logo from '../assets/mascot/logo.png';
import deadpan from '../assets/mascot/deadpan.png';
import tipsy from '../assets/mascot/tipsy.png';
import hiccup from '../assets/mascot/hiccup.png';
import sideEye from '../assets/mascot/side-eye.png';
import pointing from '../assets/mascot/pointing.png';
import celebrating from '../assets/mascot/celebrating.png';
import sad from '../assets/mascot/sad.png';
import peeking from '../assets/mascot/peeking.png';
import passedOut from '../assets/mascot/passed-out.png';

export const mascot = { logo, deadpan, tipsy, hiccup, sideEye, pointing, celebrating, sad, peeking, passedOut };

// Load every mood up front so nothing pops in late mid-game.
export function preloadMascot() {
  for (const src of Object.values(mascot)) {
    const img = new Image();
    img.src = src;
  }
}
