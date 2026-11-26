/** All geometry is authored here; no reference image/video is used at runtime. */
export const SCREEN_TEXTURE = {width: 1800, height: 1500, topOverscan: 300};
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
const text = (ctx: CanvasRenderingContext2D, value: string, x: number, y: number, size: number, color = '#d5d5d5') => {
  ctx.font = `400 ${size}px ScreenText, sans-serif`;ctx.fillStyle = color;ctx.fillText(value, x, y);
};
export function drawPhone(canvas: HTMLCanvasElement, time: number) {
  const ctx = canvas.getContext('2d')!;
  ctx.translate(0, SCREEN_TEXTURE.topOverscan);
  ctx.fillStyle = '#000'; ctx.fillRect(0, -SCREEN_TEXTURE.topOverscan, canvas.width, canvas.height);
  ctx.fillStyle = '#111113'; ctx.fillRect(0, -SCREEN_TEXTURE.topOverscan, canvas.width, 350 + SCREEN_TEXTURE.topOverscan);
  ctx.fillStyle = '#7e858e'; ctx.beginPath(); ctx.ellipse(650, 203, 84, 47, .18, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e0e2e5'; ctx.beginPath(); ctx.ellipse(650, 190, 29, 18, .18, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(650, 229, 52, 15, .18, Math.PI, Math.PI * 2); ctx.fill();
  text(ctx, '10688037970779', 500, 300, 37, '#d0d0d0'); text(ctx, '›', 920, 300, 38, '#555');
  ctx.fillStyle = '#0878c1'; ctx.beginPath(); ctx.roundRect(7, 196, 83, 38, 19); ctx.fill();text(ctx, '52', 26, 225, 30, '#8cc8ee');
  ctx.fillStyle = '#ccc';for (let i=0; i<4; i++) ctx.fillRect(935+i*13, 72-i*4, 8, 10+i*4);
  ctx.lineWidth=5;ctx.strokeStyle='#ccc';for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(1014,88,9+i*10,Math.PI*1.18,Math.PI*1.82);ctx.stroke();}
  ctx.fillStyle='#b9b9b9';ctx.beginPath();ctx.roundRect(1061,55,63,29,7);ctx.fill();ctx.fillRect(1127,65,5,12);text(ctx,'34',1070,80,24,'#161616');
  text(ctx, '信息 · 短信', 616, 440, 36, '#77777b');text(ctx, '前天 21:07', 616, 477, 36, '#77777b');
  ctx.fillStyle = '#272729'; ctx.beginPath(); ctx.roundRect(-145, 510, 1255, 300, 62); ctx.fill();
  const line = (value: string, x: number, y: number, width: number) => {
    ctx.font = '400 59px ScreenText';
    const scale = width / ctx.measureText(value).width;
    ctx.save();ctx.translate(x,y);ctx.scale(scale,.78);text(ctx,value,0,0,59);ctx.restore();
    return scale;
  };
  const message = '支付宝 “浙大通” 小程序通行码或本人';
  ctx.font = '400 59px ScreenText';
  const lineScale = 1000 / ctx.measureText(message).width;
  const highlight = ease((time - .84) / .7);
  const markerX = 65 + ctx.measureText('支付宝 “').width * lineScale;
  if (highlight > 0) {ctx.fillStyle='#d8bf14';ctx.fillRect(markerX, 650, ctx.measureText('浙大').width * lineScale * highlight, 66);}
  line('【浙江大学】欢迎您在 2026年09月04', -100, 567, 1090);
  line('~2026年09月04日访问紫金港校区。', -25, 630, 1080);
  line(message, 65, 696, 1000);
  line('身份证进入校园。', -10, 786, 565);
  ctx.strokeStyle='#c2c2c2';ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(325,575);ctx.lineTo(980,575);ctx.moveTo(-25,639);ctx.lineTo(665,639);ctx.stroke();
}
type Point = {x:number;y:number};
// Increase this to exaggerate the lens; 0 keeps only the original camera warp.
export const FISHEYE_STRENGTH = 1.15;
// Reference motion: frontal hold, clockwise roll, right edge receding.
// Angles are radians; positive roll is clockwise in canvas coordinates.
export const CAMERA_MOTION = {
  startSeconds: 0.18,
  endSeconds: 0.80,
  roll: 0.20,
  yaw: 0.58,
  pitch: -0.06,
  focalLength: 1450,
};
export function cameraPose(time: number) {
  const phase = clamp((time - CAMERA_MOTION.startSeconds) /
    (CAMERA_MOTION.endSeconds - CAMERA_MOTION.startSeconds));
  const progress = phase * phase * (3 - 2 * phase);
  return {
    progress,
    roll: CAMERA_MOTION.roll * progress,
    yaw: CAMERA_MOTION.yaw * progress,
    pitch: CAMERA_MOTION.pitch * progress,
  };
}
export function project(x: number, y: number, time: number): Point {
  const pose = cameraPose(time);
  const settle = pose.progress,nx = (x - 600) / 660,bend = Math.max(0, 1 - nx * nx);
  // Equidistant horizontal projection expands central letters and compresses
  // the edges while preserving the screen's left/right extent.
  const lensX = Math.atan(nx * FISHEYE_STRENGTH) / Math.atan(FISHEYE_STRENGTH);
  let px = 540 + 660 * lensX + 11 * Math.sin((y / 1200) * Math.PI) * nx;
  let py = y + (80 + 140 * Math.exp(-Math.pow((y - 500) / 150, 2))) * bend * ((y - 580) / 250);
  // Strong spherical bulge: upper rows bow upward and lower rows downward.
  // Smoothly engage below the header so the contact stays inside the frame.
  const lensBlend = clamp((y - 420) / 140);
  const smoothBlend = lensBlend * lensBlend * (3 - 2 * lensBlend);
  py += 95 * FISHEYE_STRENGTH * bend * Math.tanh((y - 640) / 150) * smoothBlend;
  py -= .12 * (x - 600) * clamp((y - 600) / 210);
  // Rotate the curved phone in 3D before projecting to the viewport.
  // Positive yaw places its right edge farther from the virtual camera.
  const dx = px - 540, dy = py - 550;
  const yawX = dx * Math.cos(pose.yaw);
  const yawZ = dx * Math.sin(pose.yaw);
  const pitchY = dy * Math.cos(pose.pitch) - yawZ * Math.sin(pose.pitch);
  const depth = dy * Math.sin(pose.pitch) + yawZ * Math.cos(pose.pitch);
  const perspective = CAMERA_MOTION.focalLength / (CAMERA_MOTION.focalLength + depth);
  const rollX = yawX * Math.cos(pose.roll) - pitchY * Math.sin(pose.roll);
  const rollY = yawX * Math.sin(pose.roll) + pitchY * Math.cos(pose.roll);
  px = 540 + rollX * perspective - 12 * settle;
  py = 550 + rollY * perspective + (20 - 85 * clamp((y - 200) / 300)) * settle;
  return {x:px, y:py};
}
function triangle(ctx:CanvasRenderingContext2D, source:HTMLCanvasElement, a:Point,b:Point,c:Point, u:Point,v:Point,w:Point) {
  const det = a.x*(b.y-c.y)+b.x*(c.y-a.y)+c.x*(a.y-b.y);
  const m11=(u.x*(b.y-c.y)+v.x*(c.y-a.y)+w.x*(a.y-b.y))/det;
  const m12=(u.y*(b.y-c.y)+v.y*(c.y-a.y)+w.y*(a.y-b.y))/det;
  const m21=(u.x*(c.x-b.x)+v.x*(a.x-c.x)+w.x*(b.x-a.x))/det;
  const m22=(u.y*(c.x-b.x)+v.y*(a.x-c.x)+w.y*(b.x-a.x))/det;
  const tx=u.x-m11*a.x-m21*a.y, ty=u.y-m12*a.x-m22*a.y;
  const cx=(u.x+v.x+w.x)/3, cy=(u.y+v.y+w.y)/3;
  const expand=(p:Point)=>({x:cx+(p.x-cx)*1.025,y:cy+(p.y-cy)*1.025});
  const p=expand(u),q=expand(v),r=expand(w);
  ctx.save();ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.lineTo(r.x,r.y);ctx.closePath();ctx.clip();
  ctx.setTransform(m11,m12,m21,m22,tx,ty);ctx.drawImage(source,0,0);ctx.restore();
}
export function warpPhone(canvas:HTMLCanvasElement, source:HTMLCanvasElement, time:number) {
  const ctx=canvas.getContext('2d')!;ctx.fillStyle='#000';ctx.fillRect(0,0,canvas.width,canvas.height);
  const step=20;
  for(let y=0;y<source.height;y+=step) for(let x=0;x<source.width;x+=step) {
    const a={x,y},b={x:x+step,y},c={x:x+step,y:y+step},d={x,y:y+step};
    const pa=project(a.x,a.y-SCREEN_TEXTURE.topOverscan,time),pb=project(b.x,b.y-SCREEN_TEXTURE.topOverscan,time),pc=project(c.x,c.y-SCREEN_TEXTURE.topOverscan,time),pd=project(d.x,d.y-SCREEN_TEXTURE.topOverscan,time);
    triangle(ctx,source,a,b,c,pa,pb,pc);triangle(ctx,source,a,c,d,pa,pc,pd);
  }
  for(let y=0;y<1102;y+=2){ctx.fillStyle=`rgba(0,0,0,${.035+.025*Math.sin(y*.19+time*.9)})`;ctx.fillRect(0,y,1080,1);}
  for(let y=0;y<1102;y+=5){ctx.strokeStyle='rgba(150,160,180,0.012)';ctx.beginPath();ctx.moveTo(0,y);ctx.bezierCurveTo(350,y-14,700,y+11,1080,y-4);ctx.stroke();}
  const vignette=ctx.createRadialGradient(520,490,180,520,490,790);
  vignette.addColorStop(0,'rgba(0,0,0,0)');vignette.addColorStop(.68,'rgba(0,0,0,.09)');vignette.addColorStop(1,'rgba(0,0,0,.62)');ctx.fillStyle=vignette;ctx.fillRect(0,0,1080,1102);
}


