import React, {useEffect, useRef, useState} from 'react';
import {AbsoluteFill, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {drawPhone, warpPhone, SCREEN_TEXTURE} from './screen';
export const FisheyeMessage: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const [fontHandle] = useState(() => delayRender('Loading bundled Chinese font'));
  useEffect(() => {
    const font = new FontFace('ScreenText', `url(${staticFile('screen-font.ttf')})`, {weight: '100 900'});
    font.load().then((loaded) => {(document.fonts as FontFaceSet & {add: (font: FontFace) => void}).add(loaded);setReady(true);continueRender(fontHandle);}).catch(cancelRender);
  }, [fontHandle]);
  useEffect(() => {
    if (!ready || !canvas.current) return;
    const handle = delayRender('Painting fisheye frame');
    try {
      const texture = document.createElement('canvas');texture.width = SCREEN_TEXTURE.width;texture.height = SCREEN_TEXTURE.height;
      drawPhone(texture, frame / fps);warpPhone(canvas.current, texture, frame / fps);continueRender(handle);
    } catch (error) { cancelRender(error); }
  }, [ready, frame, fps]);
  return <AbsoluteFill style={{background: '#000'}}><canvas ref={canvas} width={width} height={height} style={{width, height}} /></AbsoluteFill>;
};


