export const COLORS = {
  bg:'#FFF6FA', paper:'#FFFFFF', pink:'#F4A9C8', accent:'#D74488', rose:'#A32C61',
  pale:'#FFE0ED', blush:'#F9BED7', text:'#362639', muted:'#766470', border:'#F2DBE6',
  green:'#367A57', danger:'#B6395C'
};
export const CATEGORIES = [
  {id:'elektronik',label:'Elektronik',icon:'headset-outline',color:'#7164AB',bg:'#F1EBFA'},
  {id:'identitas',label:'Kartu & dokumen',icon:'card-outline',color:'#457C95',bg:'#E3F0F6'},
  {id:'aksesori',label:'Aksesori',icon:'key-outline',color:'#B46A93',bg:'#FBE3EE'},
  {id:'minum',label:'Botol minum',icon:'water-outline',color:'#587D6A',bg:'#E3F2E8'},
  {id:'buku',label:'Buku & alat tulis',icon:'book-outline',color:'#A37843',bg:'#F8EEDB'},
  {id:'lainnya',label:'Lainnya',icon:'cube-outline',color:'#776370',bg:'#EEE7EC'},
] as const;
export type Category=typeof CATEGORIES[number]['id'];
export type Kind='lost'|'found';
export type Status='open'|'resolved';
export type KindFilter=Kind|'all';
export type StatusFilter=Status|'all';
export type ReportInput={name:string;description:string;category:Category;kind:Kind;status:Status;date:string;place:string;handover:string;coordinates:string;accuration:string;phone?:string};
export type Report=ReportInput&{id:string;ownerId:string;createdAt:number;updatedAt:number};
export function categoryOf(value:Category){return CATEGORIES.find(c=>c.id===value)??CATEGORIES[CATEGORIES.length-1];}
export function kindOf(kind:Kind){return kind==='lost'?{label:'Hilang',color:'#B74977',bg:'#FBE3EE',icon:'search-outline' as const}:{label:'Ditemukan',color:'#367A57',bg:'#E3F2E8',icon:'checkmark-circle-outline' as const};}
export function statusOf(status:Status){return status==='resolved'?'Selesai':'Aktif';}
export function parseCoords(text:string):[number,number]|null{
  const parts=text.split(',').map(s=>s.trim());
  if(parts.length!==2||parts.some(s=>!s))return null;
  const [lat,lng]=parts.map(Number);
  return Number.isFinite(lat)&&Number.isFinite(lng)&&Math.abs(lat)<=90&&Math.abs(lng)<=180?[lat,lng]:null;
}
export function localDate(d=new Date()){return [String(d.getFullYear()).padStart(4,'0'),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');}
export function validDate(v:string){if(!/^\d{4}-\d{2}-\d{2}$/.test(v))return false;const x=new Date(v+'T00:00:00Z');return Number.isFinite(x.valueOf())&&x.toISOString().slice(0,10)===v;}
export function formatDate(v:string){return validDate(v)?new Date(v+'T00:00:00Z').toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}):v;}
export function matchReport(report:Report,search:string,category:Category|'all',kind:KindFilter='all',status:StatusFilter='all'){
  const q=search.trim().toLowerCase();
  return(category==='all'||report.category===category)&&(kind==='all'||report.kind===kind)&&(status==='all'||report.status===status)&&[report.name,report.description,report.place,categoryOf(report.category).label].join(' ').toLowerCase().includes(q);
}
export function validate(input:ReportInput):string|null{
 if(!input.name.trim()||input.name.trim().length>100)return 'Nama barang wajib diisi (maks. 100 karakter).';
 if(!CATEGORIES.some(c=>c.id===input.category))return 'Pilih kategori barang.';
 if(input.kind!=='lost'&&input.kind!=='found')return 'Pilih jenis laporan.';
 if(input.status!=='open'&&input.status!=='resolved')return 'Pilih status yang valid.';
 if(!input.place.trim()||input.place.length>120)return 'Lokasi kejadian wajib diisi (maks. 120 karakter).';
 if(!input.description.trim()||input.description.length>500)return 'Isi deskripsi umum (maks. 500 karakter).';
 if(!validDate(input.date)||input.date>localDate())return 'Tanggal harus valid (YYYY-MM-DD) dan tidak melebihi hari ini.';
 if(input.handover.length>150)return 'Tempat penitipan maksimal 150 karakter.';
 if(!parseCoords(input.coordinates))return 'Format koordinat harus latitude, longitude yang valid.';
 if(input.accuration.length>30)return 'Akurasi tidak valid.';
 const phone=(input.phone??'').replace(/[\s()+-]/g,'');
 if(phone && !/^0[0-9]{9,13}$/.test(phone))return 'Nomor WhatsApp harus berformat 08xxxxxxxxxx.';
 return null;
}
export function canManage(report:Report,uid:string|null){return Boolean(uid&&report.ownerId===uid);}
export function readReport(value:unknown,id:string):Report|null{
 if(!value||typeof value!=='object')return null;
 const r=value as Report;
 const fields=['name','description','category','kind','status','date','place','handover','coordinates','accuration','ownerId'] as const;
 if(fields.some(k=>typeof r[k]!=='string')||!r.ownerId||typeof r.createdAt!=='number'||typeof r.updatedAt!=='number')return null;
 if(validate(r))return null;
 return {...r,phone:typeof r.phone==='string'?r.phone:'',id};
}
