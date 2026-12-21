import React,{createContext,useContext,useEffect,useState} from 'react';
import {onValue,ref,push,remove,update,serverTimestamp} from 'firebase/database';
import {Report,ReportInput,readReport,validate,canManage} from './model';
import {useSession} from './session';

type State={
 reports:Report[];
 uid:string|null;
 loading:boolean;
 error:string;
 save:(data:ReportInput,id?:string)=>Promise<void>;
 erase:(id:string)=>Promise<void>;
 retry:()=>void;
};
const Context=createContext<State|null>(null);

export function ReportProvider({children}:{children:React.ReactNode}){
 const {uid,db}=useSession();
 const [reports,setReports]=useState<Report[]>([]);
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState('');
 const [attempt,setAttempt]=useState(0);

 // READ - Acara 10: dengarkan perubahan data secara realtime.
 useEffect(()=>{
  if(!uid||!db)return;
  const pointsRef=ref(db,'points/');
  return onValue(pointsRef,snapshot=>{
   const data:Report[]=[];
   snapshot.forEach(child=>{
    const report=readReport(child.val(),child.key!);
    if(report)data.push(report);
   });
   setReports(data);
   setLoading(false);
   setError('');
  },e=>{setError(e.message);setLoading(false);});
 },[uid,db,attempt]);

 async function save(data:ReportInput,id?:string){
  const issue=validate(data);
  if(issue)throw Error(issue);
  if(!uid||!db)throw Error('Masuk terlebih dahulu.');
  const old=id?reports.find(r=>r.id===id):undefined;
  if(id&&(!old||!canManage(old,uid)))throw Error('Hanya pelapor yang dapat mengedit.');

  const payload={
   name:data.name.trim(),description:data.description.trim(),
   category:data.category,kind:old?.kind??data.kind,
   status:data.status,date:data.date,place:data.place.trim(),
   handover:data.handover.trim(),phone:(data.phone??'').replace(/\s+/g,''),coordinates:data.coordinates.trim(),
   accuration:data.accuration,ownerId:uid,updatedAt:serverTimestamp()
  };

  // CREATE - Acara 10; simpan UID sebagai pemilik data.
  if(!id){
   const locationsRef=ref(db,'points/');
   await push(locationsRef,{...payload,createdAt:serverTimestamp()});
  }else{
   // UPDATE - Acara 12; tidak mengganti UID atau tanggal pembuatan.
   const pointRef=ref(db,'points/'+id);
   await update(pointRef,payload);
  }
 }

 // DELETE - Acara 11; UI dan Security Rules sama-sama memeriksa pemilik.
 async function erase(id:string){
  if(!uid||!db)throw Error('Masuk terlebih dahulu.');
  const report=reports.find(r=>r.id===id);
  if(!report||!canManage(report,uid))throw Error('Hanya pelapor yang dapat menghapus.');
  const pointRef=ref(db,'points/'+id);
  await remove(pointRef);
 }

 return <Context.Provider value={{reports,uid,loading,error,save,erase,retry:()=>{setLoading(true);setError('');setAttempt(n=>n+1);}}}>{children}</Context.Provider>;
}
export function useReports(){
 const context=useContext(Context);
 if(!context)throw Error('Missing ReportProvider');
 return context;
}
