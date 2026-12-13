/* ZIP32 store-only writer: no external libraries or recompression of original files. */
const ZIP32=(()=>{
 const table=Uint32Array.from({length:256},(_,n)=>{for(let i=0;i<8;i++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0});
 const crc=bytes=>{let c=0xffffffff;for(const b of bytes)c=table[(c^b)&255]^(c>>>8);return (c^0xffffffff)>>>0};
 const enc=new TextEncoder();
 const header=n=>{let a=new Uint8Array(n),v=new DataView(a.buffer);return {a,w:(o,x)=>v.setUint16(o,x,true),d:(o,x)=>v.setUint32(o,x,true)}};
 function safeName(n){return String(n||'imagen').replace(/[\\/\x00-\x1f\x7f:*?"<>|]/g,'_').replace(/^\.+/,'').trim().slice(0,150)||'imagen'}
 async function create(entries,onProgress=()=>{}){let parts=[],central=[],offset=0,cdSize=0,now=new Date(),time=(now.getHours()<<11)|(now.getMinutes()<<5)|(now.getSeconds()>>1),date=((Math.max(1980,now.getFullYear())-1980)<<9)|((now.getMonth()+1)<<5)|now.getDate();for(let i=0;i<entries.length;i++){let e=entries[i],blob=await e.get(),bytes=new Uint8Array(await blob.arrayBuffer()),name=enc.encode(e.name),size=bytes.length,c=crc(bytes);if(size+offset>0xffffffff-65536)throw Error('Expediente demasiado grande para ZIP.');let l=header(30);l.d(0,0x04034b50);l.w(4,20);l.w(6,0x800);l.w(10,time);l.w(12,date);l.d(14,c);l.d(18,size);l.d(22,size);l.w(26,name.length);parts.push(l.a,name,bytes);let h=header(46);h.d(0,0x02014b50);h.w(4,20);h.w(6,20);h.w(8,0x800);h.w(12,time);h.w(14,date);h.d(16,c);h.d(20,size);h.d(24,size);h.w(28,name.length);h.d(42,offset);central.push(h.a,name);cdSize+=46+name.length;offset+=30+name.length+size;onProgress(i+1,entries.length)}let end=header(22);end.d(0,0x06054b50);end.w(8,entries.length);end.w(10,entries.length);end.d(12,cdSize);end.d(16,offset);return new Blob([...parts,...central,end.a],{type:'application/zip'})}
 return {create,safeName};
})();
