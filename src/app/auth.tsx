import React,{useState} from 'react';
import {View,Text,TextInput,StyleSheet,Image,Alert,TouchableOpacity,ActivityIndicator} from 'react-native';
import {useSession} from '../session';
import {cloudConfigured} from '../firebase';
import {Page,Button,Icon,Badge,s,StateView} from '../ui';
import {COLORS as C} from '../model';

export default function AuthScreen(){
 const {ready,error,busy,login,register}=useSession();
 const [signup,setSignup]=useState(false);
 const [email,setEmail]=useState('');
 const [password,setPassword]=useState('');
 const [show,setShow]=useState(false);

 async function submit(){
  if(!email.trim()||password.length<6){
   Alert.alert('Periksa input','Masukkan email dan password minimal 6 karakter.');
   return;
  }
  try{
   if(signup)await register(email,password);
   else await login(email,password);
  }catch(e:any){
   const messages:Record<string,string>={
    'auth/invalid-email':'Format email tidak valid.',
    'auth/email-already-in-use':'Email sudah terdaftar. Silakan masuk.',
    'auth/invalid-credential':'Email atau password salah.',
    'auth/user-not-found':'Email atau password salah.',
    'auth/wrong-password':'Email atau password salah.',
    'auth/weak-password':'Password terlalu pendek.',
    'auth/network-request-failed':'Periksa koneksi internet.',
    'auth/operation-not-allowed':'Aktifkan Email/Password pada Firebase Authentication.',
   };
   Alert.alert('Belum berhasil',messages[e.code]??e.message??'Silakan coba lagi.');
  }
 }

 return <Page>
  <View style={styles.brand}>
   <Image source={require('../../assets/icon.png')} style={styles.logo}/>
   <Text style={styles.brandName}>findie.</Text>
   <Text style={styles.subtitle}>Temukan kembali yang berharga.</Text>
   <Badge label="CAMPUS LOST & FOUND"/>
  </View>
  {!ready?<ActivityIndicator color={C.accent}/>:error?<StateView error={error}/>:!cloudConfigured?
  <View style={styles.card}>
   <Icon name="settings-outline" size={30}/>
   <Text style={s.sectionTitle}>Hubungkan Firebase</Text>
   <Text style={s.small}>Isi konfigurasi Firebase pada .env.local, lalu jalankan ulang Expo. Ikuti MULAI-DISINI.md dalam folder project.</Text>
  </View>:
  <View style={styles.card}>
   <Text style={s.sectionTitle}>{signup?'Buat akun':'Selamat datang!'}</Text>
   <Text style={s.small}>{signup?'Daftar dengan email dan password.':'Masuk untuk melihat dan membuat laporan.'}</Text>
   <Text style={styles.label}>Email</Text>
   <TextInput value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} style={styles.input} placeholder="nama@email.com" placeholderTextColor={C.muted}/>
   <Text style={styles.label}>Password</Text>
   <View style={styles.pass}>
    <TextInput value={password} onChangeText={setPassword} secureTextEntry={!show} autoCapitalize="none" style={{flex:1,color:C.text,paddingVertical:12}} placeholder="Minimal 6 karakter" placeholderTextColor={C.muted}/>
    <TouchableOpacity onPress={()=>setShow(!show)} accessibilityRole="button" accessibilityLabel="Tampilkan atau sembunyikan password"><Icon name={show?'eye-off-outline':'eye-outline'}/></TouchableOpacity>
   </View>
   <Button label={busy?'Memproses…':signup?'Daftar':'Masuk'} icon={signup?'person-add-outline':'log-in-outline'} disabled={busy} onPress={submit}/>
   <TouchableOpacity onPress={()=>setSignup(!signup)} accessibilityRole="button">
    <Text style={styles.toggle}>{signup?'Sudah punya akun? Masuk':'Belum punya akun? Daftar'}</Text>
   </TouchableOpacity>
  </View>}
  <Text style={[s.small,{textAlign:'center'}]}>Satu akun untuk melaporkan kehilangan maupun temuan.</Text>
 </Page>;
}
const styles=StyleSheet.create({brand:{alignItems:'center',gap:10,paddingTop:40,paddingBottom:15},logo:{width:105,height:105,borderRadius:30},brandName:{fontSize:44,fontWeight:'900',letterSpacing:-2,color:C.rose},subtitle:{fontSize:14,color:C.muted},card:{backgroundColor:'#fff',borderColor:C.border,borderWidth:1,borderRadius:23,padding:20,gap:13},label:{fontWeight:'800',fontSize:13,color:C.text},input:{backgroundColor:C.bg,borderColor:C.border,borderWidth:1,borderRadius:14,padding:13,color:C.text},pass:{backgroundColor:C.bg,borderColor:C.border,borderWidth:1,borderRadius:14,paddingHorizontal:13,flexDirection:'row',alignItems:'center',gap:8},toggle:{color:C.accent,fontSize:13,fontWeight:'800',textAlign:'center',padding:7}});
