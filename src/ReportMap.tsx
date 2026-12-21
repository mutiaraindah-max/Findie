import React,{useMemo} from 'react';
import {View,Text,StyleSheet,ActivityIndicator} from 'react-native';
import {MAP_TEMPLATE} from './components/map-template';
import {WebView} from 'react-native-webview';
import {COLORS as C,Report,parseCoords,kindOf,statusOf} from './model';
type Props={reports:Report[];onSelect?:(id:string)=>void;onPick?:(lat:number,lng:number)=>void;selected?:string;center?:[number,number]|null;};
export function ReportMap({reports,onSelect,onPick,selected,center}:Props){
  const picking=Boolean(onPick);
  const html=useMemo(()=>{
    const data=reports.flatMap(s=>{const coords=parseCoords(s.coordinates);return coords?[{id:s.id,coords,name:s.name,category:kindOf(s.kind).label+" · "+statusOf(s.status),color:s.status==='resolved'?'#807982':kindOf(s.kind).color}]:[];});
    const encoded=JSON.stringify(data).replace(/</g,'\\u003c');
    const initial=JSON.stringify(center??[-7.773,110.377]);
    const active=JSON.stringify(selected??'').replace(/</g,'\\u003c');
    const values:Record<string,string>={ENCODED:encoded,INITIAL:initial,ACTIVE:active,PICKING:String(picking)};
    return MAP_TEMPLATE.replace(/__FINDIE_(ENCODED|INITIAL|ACTIVE|PICKING)__/g,(_,key:string)=>values[key]);
  },[reports,selected,center,picking]);
  return <View style={styles.wrap}><WebView originWhitelist={['*']} source={{html}} style={{flex:1,backgroundColor:C.pale}} javaScriptEnabled startInLoadingState
    onMessage={event=>{try{const m=JSON.parse(event.nativeEvent.data);if(m.type==='select'&&typeof m.id==='string')onSelect?.(m.id);if(m.type==='pick'&&Number.isFinite(m.lat)&&Number.isFinite(m.lng))onPick?.(m.lat,m.lng);}catch{}}}
    onShouldStartLoadWithRequest={req=>req.url==='about:blank'||req.url.startsWith('data:')||req.url.startsWith('https://unpkg.com/')||req.url.includes('tile.openstreetmap.org')}
    renderLoading={()=> <View style={styles.center}><ActivityIndicator color={C.accent}/><Text style={styles.note}>Membuka peta...</Text></View>}
    renderError={()=> <View style={styles.center}><Text style={styles.note}>Peta belum tersedia. Periksa koneksi internet.</Text></View>}/></View>;
}
const styles=StyleSheet.create({wrap:{flex:1,overflow:'hidden',borderRadius:18,backgroundColor:C.pale},center:{flex:1,justifyContent:'center',alignItems:'center',backgroundColor:C.pale},note:{color:C.muted,fontSize:12,padding:12,textAlign:'center'}});
