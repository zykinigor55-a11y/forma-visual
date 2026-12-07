// R12.4: hysteresis prevents flickering at the aerial threshold.
export function nextAerial(previous,y,targetY){const rise=y-targetY;return previous?y>24&&rise>14:y>=30&&rise>=18;}
