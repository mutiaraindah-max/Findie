import React,{useMemo,useState} from 'react';
import {View,Text,StyleSheet,Alert,Linking} from 'react-native';
import {useLocalSearchParams,useRouter} from 'expo-router';
import {useReports} from '../store';
import {categoryOf,kindOf,statusOf,formatDate,canManage,COLORS as C,parseCoords} from '../model';
import {Page,Header,IconButton,Button,Badge,StateView,Icon,s} from '../ui';
import {ReportMap} from '../ReportMap';
export default function Detail(){
 const {id}=useLocalSearchParams<{id:string}>(),router=useRouter();const {reports,uid,erase,save,loading,error}=useReports();
 const report=reports.find(r=>r.id===id),points=useMemo(()=>report?[report]:[],[report]);const [busy,setBusy]=useState(false);
 if(!report)return <Page><Header title="Detail laporan" right={<IconButton name="arrow-back" label="Kembali" onPress={()=>router.back()}/>}/><StateView loading={loading} error={error||(!loading?'Laporan tidak ditemukan.':'')}/></Page>;
 const cat=categoryOf(report.category),kind=kindOf(report.kind),coords=parseCoords(report.coordinates),mine=canManage(report,uid);
 function confirmDelete(){Alert.alert('Hapus laporan?',report!.name+' akan dihapus.',[{text:'Batal',style:'cancel'},{text:'Hapus',style:'destructive',onPress:async()=>{try{await erase(id);router.back();}catch(e:any){Alert.alert('Gagal',e.message);}}}]);}
 function resolve(){Alert.alert('Selesaikan laporan?','Tandai selesai jika barang telah ditemukan, dikembalikan, atau laporan tidak diperlukan lagi.',[{text:'Batal',style:'cancel'},{text:'Selesaikan',onPress:async()=>{setBusy(true);try{await save({...report!,status:'resolved'},id);Alert.alert('Berhasil','Laporan ditandai selesai.');}catch(e:any){Alert.alert('Gagal',e.message);}finally{setBusy(false);}}}]);}
 async function openMap(){if(!coords)return;try{await Linking.openURL('https://www.google.com/maps/search/?api=1&query='+coords.join(','));}catch{Alert.alert('Peta eksternal tidak tersedia');}}
 async function contactWhatsApp(){
  const digits=(report.phone??'').replace(/[^0-9]/g,'');
  if(!digits){Alert.alert('Kontak belum tersedia','Pelapor belum mencantumkan nomor WhatsApp.');return;}
  const intl=digits.startsWith('0')?'62'+digits.slice(1):digits;
  const message=encodeURIComponent('Halo, saya melihat laporan '+report.name+' di Findie. Saya ingin membantu menindaklanjuti laporan ini.');
  try{await Linking.openURL('https://wa.me/'+intl+'?text='+message);}catch{Alert.alert('WhatsApp tidak dapat dibuka','Pastikan WhatsApp tersedia pada perangkat.');}
 }
 return <Page><Header eyebrow="DETAIL LAPORAN" title={report.name} subtitle={report.place} right={<IconButton name="arrow-back" label="Kembali" onPress={()=>router.back()}/>}/>
 <View style={{flexDirection:'row',gap:7,flexWrap:'wrap'}}><Badge label={kind.label} color={kind.color} bg={kind.bg}/><Badge label={cat.label} color={cat.color} bg={cat.bg}/><Badge label={statusOf(report.status)} color={report.status==='resolved'?C.green:C.muted} bg={report.status==='resolved'?'#E3F2E8':'#EEE7EC'}/></View>
 <View style={{height:245,borderRadius:18,borderWidth:1,borderColor:C.border,overflow:'hidden'}}><ReportMap reports={points} selected={report.id}/></View>
 <View style={styles.box}><Text style={styles.label}>Deskripsi barang</Text><Text style={styles.body}>{report.description}</Text><View style={styles.divider}/><Text style={styles.label}>Tanggal kejadian</Text><Text style={styles.body}>{formatDate(report.date)}</Text><Text style={styles.label}>Lokasi kejadian</Text><Text style={styles.body}>{report.place}</Text><Text style={styles.label}>Koordinat</Text><Text style={styles.body}>{report.coordinates}</Text><Text style={styles.label}>Akurasi GPS</Text><Text style={styles.body}>{report.accuration==='-'?'Tidak tersedia / titik manual':report.accuration}</Text></View>
 {report.kind==='found'&&<View style={[styles.box,{backgroundColor:'#E3F2E8',borderColor:'#CEE4D5'}]}><View style={{flexDirection:'row',gap:7,alignItems:'center'}}><Icon name="shield-checkmark-outline" color={C.green}/><Text style={[styles.label,{color:C.green}]}>{report.kind==='found'?'Tempat penitipan':'Tempat penyerahan'}</Text></View><Text style={styles.body}>{report.handover||'Belum dicantumkan. Hubungi pengelola resmi lokasi apabila tersedia.'}</Text><Text style={s.small}>Informasi dari pelapor, belum diverifikasi. Buktikan kepemilikan melalui petugas di lokasi publik. Jangan sebarkan identitas pribadi.</Text></View>}
 <Button label="Buka lokasi di Google Maps" icon="navigate-outline" secondary onPress={openMap} disabled={!coords}/>{report.phone&&<Button label="Hubungi pelapor via WhatsApp" icon="chatbubble-ellipses-outline" onPress={contactWhatsApp}/>}

 {!mine&&<Text style={s.small}>Hanya akun pelapor yang dapat mengubah atau menghapus laporan ini.</Text>}
 {mine&&<>{report.status==='open'&&<Button label={busy?'Menyimpan…':'Tandai selesai'} icon="checkmark-done-outline" disabled={busy} onPress={resolve}/>}<Button label="Edit laporan" icon="create-outline" secondary onPress={()=>router.push({pathname:'/formeditlocation',params:{id}})}/><Button label="Hapus laporan" icon="trash-outline" secondary onPress={confirmDelete}/></>}
 </Page>;
}
const styles=StyleSheet.create({box:{borderWidth:1,borderColor:C.border,borderRadius:18,padding:16,gap:8,backgroundColor:'#fff'},label:{color:C.text,fontSize:13,fontWeight:'800'},body:{fontSize:14,lineHeight:21,color:C.muted},divider:{height:1,backgroundColor:C.border,marginVertical:6}});
