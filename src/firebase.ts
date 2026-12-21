import {getApps,getApp,initializeApp} from 'firebase/app';
import {getDatabase} from 'firebase/database';
import {getAuth,initializeAuth,type Persistence} from 'firebase/auth';
import * as AuthSDK from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
const config={
 apiKey:process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
 authDomain:process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
 databaseURL:process.env.EXPO_PUBLIC_FIREBASE_DATABASE_URL,
 projectId:process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
 appId:process.env.EXPO_PUBLIC_FIREBASE_APP_ID
};
export const cloudConfigured=Object.values(config).every(v=>typeof v==='string'&&v.trim()!=='');
export function connectCloud(){
 if(!cloudConfigured)throw Error('Firebase belum dikonfigurasi.');
 const app=getApps().length?getApp():initializeApp(config);
 const persistence=(AuthSDK as unknown as {getReactNativePersistence?:(storage:typeof AsyncStorage)=>Persistence}).getReactNativePersistence;
 if(!persistence)throw Error('Gunakan runtime React Native.');
 let auth;
 try{auth=initializeAuth(app,{persistence:persistence(AsyncStorage)});}
 catch(e:any){if(e?.code!=='auth/already-initialized')throw e;auth=getAuth(app);}
 return {auth,db:getDatabase(app)};
}
