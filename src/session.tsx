import React,{createContext,useContext,useEffect,useState,useRef} from 'react';
import {Auth,User,onAuthStateChanged,signInWithEmailAndPassword,createUserWithEmailAndPassword,signOut} from 'firebase/auth';
import {Database} from 'firebase/database';
import {cloudConfigured,connectCloud} from './firebase';

type Session={
 account:User|null;
 uid:string|null;
 ready:boolean;
 db:Database|null;
 error:string;
 busy:boolean;
 login:(email:string,password:string)=>Promise<void>;
 register:(email:string,password:string)=>Promise<void>;
 logout:()=>Promise<void>;
};
const Context=createContext<Session|null>(null);

export function SessionProvider({children}:{children:React.ReactNode}){
 const [account,setAccount]=useState<User|null>(null);
 const [ready,setReady]=useState(!cloudConfigured);
 const [db,setDb]=useState<Database|null>(null);
 const [error,setError]=useState('');
 const [busy,setBusy]=useState(false);
 const client=useRef<Auth|null>(null);

 useEffect(()=>{
  if(!cloudConfigured)return;
  let active=true;
  let unsubscribe:undefined|(()=>void);
  Promise.resolve().then(()=>{
   if(!active)return;
   const firebase=connectCloud();
   client.current=firebase.auth;
   setDb(firebase.db);
   // UID dari akun Firebase yang sedang login, bukan dari input pengguna.
   unsubscribe=onAuthStateChanged(firebase.auth,user=>{
    if(active){setAccount(user);setReady(true);}
   },e=>{if(active){setError(e.message);setReady(true);}});
  }).catch(e=>{if(active){setError(e.message);setReady(true);}});
  return()=>{active=false;unsubscribe?.();};
 },[]);

 function auth(){
  if(!client.current)throw Error('Firebase belum siap. Isi konfigurasi .env.local terlebih dahulu.');
  return client.current;
 }
 async function login(email:string,password:string){
  setBusy(true);
  try{await signInWithEmailAndPassword(auth(),email.trim(),password);}
  finally{setBusy(false);}
 }
 async function register(email:string,password:string){
  setBusy(true);
  try{await createUserWithEmailAndPassword(auth(),email.trim(),password);}
  finally{setBusy(false);}
 }
 async function logout(){
  setBusy(true);
  try{await signOut(auth());}
  finally{setBusy(false);}
 }

 return <Context.Provider value={{account,uid:account?.uid??null,ready,db,error,busy,login,register,logout}}>{children}</Context.Provider>;
}
export function useSession(){
 const session=useContext(Context);
 if(!session)throw Error('Missing SessionProvider');
 return session;
}
