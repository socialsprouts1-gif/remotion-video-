import {useEffect, useState} from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';

let ready = false;
const P =
  typeof document === 'undefined'
    ? Promise.resolve()
    : new FontFace('Inter', `url(${staticFile('fonts/Inter.ttf')})`, {weight: '100 900'})
        .load()
        .then((ff) => (document.fonts as unknown as {add: (f: FontFace) => void}).add(ff))
        .then(() => {
          ready = true;
        });

export const useFonts = () => {
  const [ok, setOk] = useState(ready);
  const [h] = useState(() => (ready ? null : delayRender('fonts')));
  useEffect(() => {
    P.then(() => {
      setOk(true);
      if (h !== null) continueRender(h);
    });
  }, [h]);
  return ok;
};
