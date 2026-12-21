import React from 'react';
import {View,Text,Image,StyleSheet,Alert} from 'react-native';
import {Page,Header,Icon,s,Section,Button} from '../../ui';
import {useSession} from '../../session';
import {COLORS as C} from '../../model';

export default function About(){
 const {account,logout,busy}=useSession();
 async function out(){try{await logout();}catch(e:any){Alert.alert('Gagal keluar',e.message);}}
 return <Page>
  <Header title="Akun saya" subtitle="Satu akun untuk semua laporan Findie."/>
  <View style={styles.logo}>
   <Image source={require('../../../assets/icon.png')} style={{width:96,height:96,borderRadius:25}}/>
   <Text style={{fontSize:23,fontWeight:'800',color:C.text}}>Findie</Text>
   <Text style={s.small}>{account?.email}</Text>
   <Button label="Keluar akun" icon="log-out-outline" secondary disabled={busy} onPress={out}/>
  </View>
  <Section title="Cara menggunakan"/>
  {[
   ['search-outline','Buat laporan kehilangan atau temuan.'],
   ['map-outline','Pilih lokasi menggunakan GPS atau titik pada peta.'],
   ['list-outline','Cari laporan di daftar atau peta bersama.'],
   ['checkmark-done-outline','Ubah status menjadi selesai setelah barang ditemukan atau dikembalikan.']
  ].map(([ic,txt])=><View key={txt} style={styles.line}><Icon name={ic as any}/><Text style={[styles.body,{flex:1}]}>{txt}</Text></View>)}
  <Section title="Hak akses"/>
  <Text style={styles.body}>Semua pengguna yang login dapat melihat laporan. Hanya akun yang membuat laporan dapat mengedit, mengubah status, dan menghapusnya.</Text>
  <Section title="Privasi dan sumber data"/>
  <Text style={styles.body}>Gunakan lokasi kejadian di kampus, bukan alamat rumah. Jangan tuliskan nomor identitas, nomor seri, kontak pribadi, atau data sensitif. Cocokkan kepemilikan secara langsung di tempat umum. Findie bukan layanan resmi kampus. Data berasal dari GPS atau titik manual dan laporan pengguna. Basemap © OpenStreetMap contributors.</Text>
 </Page>;
}
const styles=StyleSheet.create({logo:{backgroundColor:'#fff',borderWidth:1,borderColor:C.border,borderRadius:22,alignItems:'center',gap:10,padding:25},body:{color:C.muted,fontSize:14,lineHeight:21},line:{padding:12,borderRadius:13,backgroundColor:'#fff',borderWidth:1,borderColor:C.border,flexDirection:'row',alignItems:'center',gap:13}});
