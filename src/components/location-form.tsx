import React,{useMemo,useState} from 'react';
import {View,Text,TextInput,Alert,TouchableOpacity,StyleSheet,ActivityIndicator,Platform} from 'react-native';
import {useLocalSearchParams,useRouter} from 'expo-router';
import * as Location from 'expo-location';
import {useReports} from '../store';
import {CATEGORIES,Category,Kind,Status,Report,COLORS as C,parseCoords,validate,localDate,canManage,kindOf} from '../model';
import {Button,Header,Icon,IconButton,Page,StateView,s,FilterRow} from '../ui';
import {ReportMap} from '../ReportMap';
const NO_REPORTS:Report[]=[];
export default function LocationForm({editing=false}:{editing?:boolean}){
 const router=useRouter();const params=useLocalSearchParams<{id?:string;kind?:string}>();const id=editing?params.id:undefined;const kind=params.kind;const {reports,uid,loading,error}=useReports();
 const prev=reports.find(x=>x.id===id);
 if(editing&&(!id||loading||!prev||error||!canManage(prev,uid)))return <Page><Header title="Edit laporan" right={<IconButton name="close-outline" label="Kembali" onPress={()=>router.back()}/>}/><StateView loading={loading} error={error||(!loading?'Laporan tidak ditemukan atau bukan milikmu.':'')}/></Page>;
 return <FormFields key={id??('new-'+(kind??'lost'))} id={id} prev={prev} initialKind={kind==='found'?'found':'lost'}/>;
}
function FormFields({id,prev,initialKind}:{id?:string;prev?:Report;initialKind:Kind}){
 const router=useRouter();const {save,loading,error}=useReports();
 const [name,setName]=useState(prev?.name??''),[description,setDescription]=useState(prev?.description??''),[category,setCategory]=useState<Category>(prev?.category??'lainnya'),[kind,setKind]=useState<Kind>(prev?.kind??initialKind),[status,setStatus]=useState<Status>(prev?.status??'open'),[date,setDate]=useState(prev?.date??localDate()),[place,setPlace]=useState(prev?.place??''),[handover,setHandover]=useState(prev?.handover??''),[phone,setPhone]=useState(prev?.phone??''),[coordinates,setCoordinates]=useState(prev?.coordinates??''),[accuration,setAccuration]=useState(prev?.accuration??'-');
 const [busy,setBusy]=useState(false),[gps,setGps]=useState(false),[pick,setPick]=useState(false);
 const center=useMemo(()=>parseCoords(coordinates),[coordinates]);
 async function getCoordinates(){setGps(true);try{
   // Mengikuti pola GPS praktikum: cek layanan, izin, posisi saat ini, dan fallback.
   let enabled=await Location.hasServicesEnabledAsync();
   if(!enabled&&Platform.OS==='android'){try{await Location.enableNetworkProviderAsync();enabled=await Location.hasServicesEnabledAsync();}catch{/* aktifkan GPS dari pengaturan perangkat */}}
   if(!enabled)throw Error('Aktifkan GPS/lokasi perangkat, lalu coba kembali.');
   const permission=await Location.requestForegroundPermissionsAsync();
   if(permission.status!=='granted')throw Error('Izin lokasi belum diberikan. Izinkan Findie mengakses lokasi saat digunakan.');
   let current:Location.LocationObject|null=null;
   try{current=await Location.getCurrentPositionAsync({accuracy:Location.Accuracy.Balanced});}
   catch(posError){console.warn('GPS realtime gagal, mencoba lokasi terakhir:',posError);current=await Location.getLastKnownPositionAsync({});}
   if(!current)throw Error('Lokasi belum tersedia. Pastikan GPS aktif dan coba di area terbuka, atau pilih titik pada peta.');
   setCoordinates(`${current.coords.latitude.toFixed(6)}, ${current.coords.longitude.toFixed(6)}`);
   setAccuration(current.coords.accuracy!=null?`${current.coords.accuracy.toFixed(1)} m`:'-');
  }catch(e:any){Alert.alert('Lokasi tidak tersedia',e.message||'Pilih titik peta atau masukkan koordinat manual.');}finally{setGps(false);}}
 async function persist(){
  const data={name,description,category,kind,status,date,place,handover:kind==='found'?handover:'',coordinates,accuration,phone};
  const issue=validate(data);if(issue){Alert.alert('Periksa input',issue);return;}
  if(!phone.trim()){Alert.alert('Nomor WhatsApp diperlukan','Isi nomor WhatsApp aktif agar pelapor dapat dihubungi.');return;}
  setBusy(true);try{await save(data,id);Alert.alert('Berhasil',id?'Laporan diperbarui.':'Laporan tersimpan.');if(id){router.back();}else{setName('');setDescription('');setCategory('lainnya');setStatus('open');setDate(localDate());setPlace('');setHandover('');setPhone('');setCoordinates('');setAccuration('-');setPick(false);router.navigate('/lokasi');}}catch(e:any){Alert.alert('Gagal menyimpan',e.message);}finally{setBusy(false);}
 }
 function handleSave(){return persist();}
 function handleUpdate(){return persist();}
 return <Page><Header eyebrow={id?'PERBARUI LAPORAN':'LAPORAN BARU'} title={id?'Edit laporan':'Laporkan barang'} subtitle="Catat informasi umum dan lokasi kejadian." right={<IconButton name="close-outline" label="Kembali" onPress={()=>id?router.back():router.navigate('/lokasi')}/>}/>
 {error&&<StateView error={error}/>}
 <View style={styles.box}><Text style={styles.label}>Jenis laporan *</Text><View style={styles.row}>{(['lost','found'] as const).map(k=>{const info=kindOf(k);return <TouchableOpacity key={k} accessibilityRole="button" accessibilityState={{selected:kind===k}} onPress={()=>{if(!id)setKind(k);}} style={[styles.kind,{backgroundColor:info.bg,borderColor:kind===k?info.color:C.border}]}><Icon name={info.icon} color={info.color}/><Text style={{color:info.color,fontWeight:'800'}}>{info.label}</Text>{kind===k&&<Icon name="checkmark-circle" size={17} color={info.color}/>}</TouchableOpacity>})}</View>
 <Text style={styles.label}>Nama barang *</Text><TextInput style={styles.input} value={name} onChangeText={setName} maxLength={100} placeholder="Misalnya: tumbler pink" placeholderTextColor={C.muted}/>
 <Text style={styles.label}>Kategori *</Text><View style={styles.categories}>{CATEGORIES.map(c=><TouchableOpacity key={c.id} style={[styles.cat,category===c.id&&{borderColor:C.accent,backgroundColor:C.pale}]} onPress={()=>setCategory(c.id)} accessibilityRole="button" accessibilityState={{selected:category===c.id}}><Icon name={c.icon} color={c.color} size={19}/><Text style={{fontSize:12,fontWeight:'700',color:C.text}}>{c.label}</Text>{category===c.id&&<Icon name="checkmark-circle" size={15}/>}</TouchableOpacity>)}</View>
 <Text style={styles.label}>Deskripsi umum *</Text><TextInput style={[styles.input,{minHeight:76,textAlignVertical:'top'}]} value={description} onChangeText={setDescription} maxLength={500} multiline placeholder="Warna, jenis, atau ukuran umum barang" placeholderTextColor={C.muted}/><Text style={s.small}>Jangan tulis nomor kartu, nomor seri, isi dompet, kontak pribadi,.</Text>
 <Text style={styles.label}>Nomor WhatsApp pelapor *</Text><TextInput style={styles.input} value={phone} onChangeText={setPhone} maxLength={15} keyboardType="phone-pad" placeholder="08xxxxxxxxxx" placeholderTextColor={C.muted}/><Text style={s.small}>Nomor digunakan agar mahasiswa lain dapat menghubungi pelapor.</Text>
 <Text style={styles.label}>Tanggal kejadian *</Text><TextInput style={styles.input} value={date} onChangeText={setDate} maxLength={10} autoCapitalize="none" placeholder="YYYY-MM-DD" placeholderTextColor={C.muted}/>
 <Text style={styles.label}>Nama lokasi kejadian *</Text><TextInput style={styles.input} value={place} onChangeText={setPlace} maxLength={120} placeholder="Gedung, kantin, atau ruang kelas" placeholderTextColor={C.muted}/>
 {kind==='found'&&<><Text style={styles.label}>Tempat penitipan (opsional)</Text><TextInput style={styles.input} value={handover} onChangeText={setHandover} maxLength={150} placeholder="Contoh: meja informasi kampus" placeholderTextColor={C.muted}/></>}
 </View>
 <View style={styles.box}><Text style={styles.label}>Titik kejadian *</Text><Text style={s.small}>Gunakan GPS hanya jika sedang berada di lokasi kejadian. Jika tidak, pilih titik pada peta.</Text><Button label={gps?'Mengambil GPS…':'Ambil lokasi GPS'} icon="locate-outline" onPress={getCoordinates} disabled={gps||busy}/>{gps&&<ActivityIndicator color={C.accent}/>}
 <Text style={s.small}>Format koordinat: latitude, longitude</Text><TextInput style={styles.input} value={coordinates} onChangeText={v=>{setCoordinates(v);setAccuration('-');}} autoCapitalize="none" placeholder="-7.770000, 110.370000" placeholderTextColor={C.muted}/>
 <Text style={styles.label}>Akurasi GPS</Text><View style={styles.accuracy}><Icon name="radio-outline" color={C.green}/><Text style={{fontWeight:'700',color:C.text}}>{accuration==='-'?'Belum diukur / manual':accuration}</Text></View>
 <Button label={pick?'Tutup pemilihan peta':'Pilih titik pada peta'} icon="map-outline" secondary onPress={()=>setPick(v=>!v)}/>
 {pick&&<><Text style={s.small}>Ketuk peta atau geser marker. Koordinat otomatis terisi.</Text><View style={{height:245}}><ReportMap reports={NO_REPORTS} center={center} onPick={(lat,lng)=>{setCoordinates(lat.toFixed(6)+', '+lng.toFixed(6));setAccuration('-');}}/></View></>}
 </View>
 {id&&<View style={styles.box}><Text style={styles.label}>Status laporan</Text><FilterRow value={status} onChange={v=>setStatus(v as Status)} options={[{id:'open',label:'Aktif'},{id:'resolved',label:'Selesai'}]}/><Text style={s.small}>Pilih selesai jika barang telah ditemukan, dikembalikan, atau laporan ditutup.</Text></View>}
 <Button label={busy?'Menyimpan…':id?'Simpan perubahan':'Simpan laporan'} icon="checkmark-circle-outline" disabled={busy||gps||loading||!!error} onPress={id?handleUpdate:handleSave}/>
 <Text style={[s.small,{textAlign:'center'}]}>GPS hanya diakses dengan izin. Laporan cloud dapat dilihat pengguna lain yang masuk.</Text>
 </Page>;
}
const styles=StyleSheet.create({box:{padding:16,borderRadius:18,borderWidth:1,borderColor:C.border,backgroundColor:'#fff',gap:12},label:{fontWeight:'800',fontSize:14,color:C.text},input:{backgroundColor:C.bg,borderColor:C.border,borderWidth:1,borderRadius:12,padding:12,fontSize:14,color:C.text},row:{flexDirection:'row',gap:8},kind:{flex:1,borderWidth:1.5,borderRadius:14,padding:10,gap:5,alignItems:'center'},categories:{flexDirection:'row',flexWrap:'wrap',gap:8},cat:{borderRadius:11,borderWidth:1,borderColor:C.border,backgroundColor:C.bg,padding:10,gap:6,flexDirection:'row',alignItems:'center',flexGrow:1},accuracy:{gap:8,flexDirection:'row',alignItems:'center',padding:12,backgroundColor:'#E3F2E8',borderRadius:12}});
