import {NativeTabs} from 'expo-router/unstable-native-tabs';
import {COLORS as C} from '../model';

export default function AppTabs(){
 return <NativeTabs tintColor={C.accent} iconColor={{default:C.muted,selected:C.accent}} backgroundColor="#FFFFFF" indicatorColor={C.pale} labelStyle={{fontSize:11}}>
  <NativeTabs.Trigger name="index">
   <NativeTabs.Trigger.Label>Beranda</NativeTabs.Trigger.Label>
   <NativeTabs.Trigger.Icon src={require('../../assets/images/tabIcons/house-solid.png')} renderingMode="template"/>
  </NativeTabs.Trigger>
  <NativeTabs.Trigger name="mapwebview">
   <NativeTabs.Trigger.Label>Peta</NativeTabs.Trigger.Label>
   <NativeTabs.Trigger.Icon src={require('../../assets/images/tabIcons/map-location-dot-solid.png')} renderingMode="template"/>
  </NativeTabs.Trigger>
  <NativeTabs.Trigger name="lokasi">
   <NativeTabs.Trigger.Label>Laporan</NativeTabs.Trigger.Label>
   <NativeTabs.Trigger.Icon src={require('../../assets/images/tabIcons/list-solid.png')} renderingMode="template"/>
  </NativeTabs.Trigger>
  <NativeTabs.Trigger name="forminputlocation">
   <NativeTabs.Trigger.Label>Tambah</NativeTabs.Trigger.Label>
   <NativeTabs.Trigger.Icon src={require('../../assets/images/tabIcons/plus-solid.png')} renderingMode="template"/>
  </NativeTabs.Trigger>
  <NativeTabs.Trigger name="about">
   <NativeTabs.Trigger.Label>Akun</NativeTabs.Trigger.Label>
   <NativeTabs.Trigger.Icon src={require('../../assets/images/tabIcons/circle-info-solid.png')} renderingMode="template"/>
  </NativeTabs.Trigger>
 </NativeTabs>;
}
