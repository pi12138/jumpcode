// Offline renderer. See website/README.md for fonts and dependencies.
const {createCanvas, GlobalFonts} = require('@napi-rs/canvas');
const {spawn} = require('node:child_process');
const {once} = require('node:events');
const fs = require('node:fs');
const path = require('node:path');

for (const [file, family] of [['Open_Sans/OpenSans-Regular.ttf','Sans'], ['Open_Sans/OpenSans-Bold.ttf','Bold'], ['NotoSansSC-Regular.otf','CJK']]) {
  if (!GlobalFonts.registerFromPath(path.join(process.env.FONT_DIR, file), family)) throw Error(file);
}
const width = 1440, height = 900, fps = 24, duration = 19;
const canvas = createCanvas(width, height);
const ctx = canvas.getContext('2d');
const en = process.argv[2] === 'en';
const t = (zh, english) => en ? english : zh;
const name = 'public/workflow-' + t('zh','en');
const ink = '#f6faf9', muted = '#afc1c8', mint = '#71edca', gold = '#ffc98b';
const clamp = n => Math.max(0, Math.min(n, 1));
const ease = n => (1 - Math.cos(Math.PI * clamp(n))) / 2;

function rect(x, y, w, h, color, radius=0) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fill();
}
function label(text, x, y, size, color=ink, bold=false, align='left', max=1300) {
  ctx.font = size + 'px ' + (bold ? 'Bold' : 'Sans') + ', CJK';
  ctx.textAlign = align;
  ctx.fillStyle = color;
  ctx.fillText(text, x, y, max);
  if (bold && /[\u4e00-\u9fff]/.test(text)) {
    ctx.strokeStyle = color;
    ctx.lineWidth = .85;
    ctx.strokeText(text, x, y, max);
  }
}
function pointer(x,y,click) {
  ctx.save();
  ctx.translate(x,y);
  if (click > 0 && click < 1) {
    ctx.strokeStyle = 'rgba(255,201,139,'+(1-click)+')';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0,0,click*45,0,Math.PI*2); ctx.stroke();
  }
  ctx.beginPath();
  for (const [i,[a,b]] of [[0,0],[6,36],[14,26],[23,43],[31,39],[21,22],[35,22]].entries()) {
    if (i===0) ctx.moveTo(a,b); else ctx.lineTo(a,b);
  }
  ctx.closePath(); ctx.lineWidth=3; ctx.strokeStyle='#0b1621'; ctx.stroke();
  ctx.fillStyle=ink; ctx.fill(); ctx.restore();
}
function terminal(s, jc) {
  label('me@devvm',32,138,31,mint,true);
  label('~/project/api',32,193,40,ink,true);
  label('$',32,275,38,mint);
  const cmd = 'jc client .'.slice(0, jc ? Math.floor(clamp((s-11.5)/1.8)*11) : 0);
  label(cmd,78,275,42,ink,true);
  if (s < 13.7) rect(83+ctx.measureText(cmd).width,242,4,42,mint);
  else label(t('已向 Windows 发送打开请求','Open request sent to Windows'),32,348,25,mint);
}
function picker(s) {
  const step = s<5 ? 0 : s<7.5 ? 1 : 2;
  const start=[2.5,5,7.5][step], local=s-start;
  const entered = '/home/me/project/api'.slice(0,Math.floor(clamp((local-.15)/1.6)*20));
  const rows = [
    ['Remote-SSH',t('连接到主机…','Connect to Host…'),t('打开 SSH 配置文件','Open SSH Configuration File')],
    [t('选择 SSH 主机','Select SSH host'),'devvm','staging'],
    [t('打开文件夹','Open Folder'), entered+'│',t('确定','OK')]
  ][step];
  label(rows[0],32,130,30,muted,true);
  rect(25,166,590,75,'#463d37',12);
  label(rows[1],46,215,32,gold,true);
  if (step===2) rect(445,270,170,63,'#463d37',12);
  label(rows[2],step===2?503:46,step===2?312:296,28,step===2?gold:muted);
  const p=ease((local-(step===2?1.55:.35))/.65);
  pointer(565-p*(step===2?12:220),352-p*(step===2?47:145),(local-(step===2?2.25:1.9))*3);
}
function editor() {
  label('API',32,125,28,muted,true);
  rect(15,155,179,53,'#273e47',7);
  label('main.go',32,191,27,mint,true);
  label('go.mod',32,248,27,muted);
  rect(202,78,2,282,'#31434e');
  label('package main',236,130,30,'#cfb9ff');
  label('func main() {',236,226,30,'#8fdbff');
  label('serve()',273,270,30,ink);
  label('}',236,314,30);
  rect(0,360,640,60,'#116656');
  label('SSH: devvm   /   ~/project/api',24,400,26,ink,true);
}
function panel(x, s, jc) {
  const doneAt = jc ? 14.6 : 10.25;
  const done = s>=doneAt;
  const manual = !jc && s>=2.5 && !done;
  const accent = jc ? mint : gold;
  ctx.save();
  ctx.translate(x, 228);
  label(jc?'Jumpcode':t('手动连接','Manual connection'),0,-34,36,accent,true);
  label(jc?t('已配对','Paired'): 'Remote-SSH',640,-34,24,muted,false,'right');
  ctx.beginPath(); ctx.roundRect(0,0,640,420,20); ctx.clip();
  rect(0,0,640,420,'#13232e');
  rect(0,0,640,67,'#213440');
  for(let i=0;i<3;i++) rect(24+i*24,28,12,12,['#fc8e84',gold,mint][i],6);
  label(done||manual?'Windows   /   VS Code':'Linux   /   SSH',320,44,25,ink,false,'center');
  const transition = done ? doneAt : manual ? 2.5 : -2;
  const p=ease((s-transition)/.35);
  ctx.globalAlpha=.35+.65*p; ctx.translate(0,22*(1-p));
  if(done) editor(); else if(manual) picker(s); else terminal(s,jc);
  ctx.restore();
}
const script = [
  [0,'你已在 Linux 终端进入 ~/project/api','Your Linux shell is already in ~/project/api'],
  [2.5,'切回 Windows，打开 VS Code 的远程连接菜单','Switch to VS Code on Windows and open Remote-SSH'],
  [5,'再次选择刚才登录的主机 devvm','Select devvm, the host you’re already using'],
  [7.5,'找到或输入项目路径，再打开文件夹','Find or enter the remote folder path and open it'],
  [10.25,'现在，从同一个终端试试 Jumpcode','Now try Jumpcode from the same shell'],
  [11.5,'配对后，在当前目录运行 jc client .','After pairing, run jc client . in the current folder'],
  [14.6,'两种方式都通过 Remote-SSH 打开同一个目录','Both use Remote-SSH to open the same folder'],
  [16.8,'Jumpcode 省去了重新选主机、找目录的步骤','Skip selecting the host and finding the folder again']
];
function frame(s, poster=false) {
  rect(0,0,width,height,'#09151e');
  label(t('从 Linux 终端打开 Windows 上的 VS Code','From Linux to VS Code on Windows'),60,86,47,ink,true);
  label(t('流程示意','Simulation'),1380,82,24,muted,false,'right');
  rect(60,119,1320,2,'#273a44');
  panel(60, poster?9.4:s,false);
  panel(740, poster?13.5:s,true);
  const cue=script.findLast(([start])=>start<=s);
  const caption=poster?t('同一个目录，手动选择还是一条命令？','Same folder. Pick it again or run one command?'):cue[en?2:1];
  label(caption,720,752,40,ink,true,'center');
  label(t('已配置 SSH 与 Remote-SSH  ·  画面节奏不代表连接耗时','SSH and Remote-SSH configured  ·  Timing is illustrative'),720,817,24,muted,false,'center');
  if(!poster) rect(0,892,width*s/duration,8,mint);
}
async function render() {
  frame(0,true);
  fs.writeFileSync(name+'.png', canvas.toBuffer('image/png'));
  if(process.argv.includes('--poster')) return;
  const ff = spawn(process.env.FFMPEG || 'ffmpeg', [
    '-v','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',width+'x'+height,'-r',String(fps),'-i','-',
    '-an','-c:v','libx264','-threads','2','-preset','fast','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart',name+'.mp4'
  ], {stdio:['pipe','inherit','inherit']});
  const exit = once(ff,'exit');
  for(let i=0;i<duration*fps;i++) {
    frame(i/fps);
    if(!ff.stdin.write(Buffer.from(canvas.data()))) await once(ff.stdin,'drain');
  }
  ff.stdin.end();
  if((await exit)[0]!==0) throw Error('Encoding failed');
}
render();
