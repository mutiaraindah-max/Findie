import React from 'react';
import {View,Text,StyleSheet,TouchableOpacity,ScrollView,TextInput,ActivityIndicator,ViewStyle} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {Ionicons,FontAwesome6} from '@expo/vector-icons';
import {COLORS as C, CATEGORIES, Category, Report,categoryOf,kindOf,statusOf,formatDate,KindFilter,StatusFilter} from './model';
type IconName=React.ComponentProps<typeof Ionicons>['name'];
export function Icon({name,size=22,color=C.accent}:{name:IconName;size?:number;color?:string}){if(name==='create-outline'||name==='trash-outline')return <FontAwesome6 name={name==='create-outline'?'pen-to-square':'trash'} size={size} color={color}/>;return <Ionicons name={name} size={size} color={color}/>;}
export function Page({children,scroll=true,style}:{children:React.ReactNode;scroll?:boolean;style?:ViewStyle}) {
  return <SafeAreaView style={[s.page,style]} edges={['top','left','right']}>{scroll?<ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">{children}</ScrollView>:children}</SafeAreaView>;
}
export function Header({eyebrow,title,subtitle,right}:{eyebrow?:string;title:string;subtitle?:string;right?:React.ReactNode}){
  return <View style={s.header}><View style={{flex:1}}>{eyebrow&&<Text style={s.eyebrow}>{eyebrow}</Text>}<Text style={s.title}>{title}</Text>{subtitle&&<Text style={s.subtitle}>{subtitle}</Text>}</View>{right}</View>;
}
export function Button({label,onPress,icon,secondary=false,disabled=false}:{label:string;onPress:()=>void;icon?:IconName;secondary?:boolean;disabled?:boolean}){
  return <TouchableOpacity accessibilityRole="button" activeOpacity={.75} disabled={disabled} onPress={onPress} style={[s.button,secondary&&s.secondary,disabled&&{opacity:.45}]}>{icon&&<Icon name={icon} color={secondary?C.accent:'#fff'} size={19}/>}<Text style={[s.buttonText,secondary&&{color:C.accent}]}>{label}</Text></TouchableOpacity>;
}
export function IconButton({name,onPress,label,danger=false}:{name:IconName;onPress:()=>void;label:string;danger?:boolean}){
  return <TouchableOpacity onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={[s.iconButton,danger&&{backgroundColor:'#FCE6EA'}]}><Icon name={name} color={danger?C.danger:C.accent} size={21}/></TouchableOpacity>;
}
export function Section({title,action,onAction}:{title:string;action?:string;onAction?:()=>void}){
  return <View style={s.section}><Text style={s.sectionTitle}>{title}</Text>{action&&<TouchableOpacity onPress={onAction}><Text style={{color:C.accent,fontWeight:'700'}}>{action}</Text></TouchableOpacity>}</View>;
}
export function Badge({label,color=C.accent,bg=C.pale}:{label:string;color?:string;bg?:string}){return <View style={[s.badge,{backgroundColor:bg}]}><Text style={{color,fontWeight:'700',fontSize:11}}>{label}</Text></View>;}
export function Filters({selected,onChange}:{selected:Category|'all';onChange:(value:Category|'all')=>void}){
  return <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:8,paddingVertical:3}}>{[{id:'all' as const,label:'Semua'},...CATEGORIES].map(c=><TouchableOpacity key={c.id} onPress={()=>onChange(c.id)} style={[s.filter,selected===c.id&&s.filterOn]}><Text style={{color:selected===c.id?'#fff':C.muted,fontWeight:'700',fontSize:12}}>{c.label}</Text></TouchableOpacity>)}</ScrollView>;
}
export function Search({value,onChange}:{value:string;onChange:(t:string)=>void}){return <View style={s.search}><Icon name="search-outline" color={C.muted}/><TextInput accessibilityLabel="Cari laporan" placeholder="Cari barang atau nama lokasi..." placeholderTextColor={C.muted} value={value} onChangeText={onChange} style={{flex:1,color:C.text,fontSize:14,paddingVertical:10}}/>{value!==''&&<TouchableOpacity accessibilityLabel="Hapus pencarian" onPress={()=>onChange('')}><Icon name="close-circle-outline"/></TouchableOpacity>}</View>;}
export function FilterRow({options,value,onChange}:{options:{id:string;label:string}[];value:string;onChange:(value:string)=>void}){
 return <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:8,paddingVertical:3}}>{options.map(x=><TouchableOpacity key={x.id} accessibilityRole="button" accessibilityState={{selected:x.id===value}} onPress={()=>onChange(x.id)} style={[s.filter,x.id===value&&s.filterOn]}><Text style={{color:x.id===value?'#fff':C.muted,fontWeight:'700',fontSize:12}}>{x.label}</Text></TouchableOpacity>)}</ScrollView>;
}
export function KindFilters({value,onChange}:{value:KindFilter;onChange:(value:KindFilter)=>void}){
 return <FilterRow value={value} onChange={v=>onChange(v as KindFilter)} options={[{id:'all',label:'Semua'},{id:'lost',label:'Hilang'},{id:'found',label:'Ditemukan'}]}/>;
}
export function StatusFilters({value,onChange}:{value:StatusFilter;onChange:(value:StatusFilter)=>void}){
 return <FilterRow value={value} onChange={v=>onChange(v as StatusFilter)} options={[{id:'all',label:'Semua status'},{id:'open',label:'Aktif'},{id:'resolved',label:'Selesai'}]}/>;
}
export function ReportCard({report,onPress,right}:{report:Report;onPress:()=>void;right?:React.ReactNode}){
 const cat=categoryOf(report.category),kind=kindOf(report.kind);
 return <View style={s.card}><TouchableOpacity onPress={onPress} style={s.cardMain} accessibilityRole="button"><View style={[s.categoryIcon,{backgroundColor:cat.bg}]}><Icon name={cat.icon} color={cat.color}/></View><View style={{flex:1,gap:5}}><View style={{flexDirection:'row',gap:5,flexWrap:'wrap'}}><Badge label={kind.label} color={kind.color} bg={kind.bg}/>{report.status==='resolved'&&<Badge label={statusOf(report.status)} color={C.green} bg="#E7F2E8"/>}</View><Text style={s.cardTitle} numberOfLines={2}>{report.name}</Text><Text style={s.small} numberOfLines={1}>{report.place}</Text><Text style={[s.small,{fontSize:11}]}>{formatDate(report.date)}</Text></View></TouchableOpacity>{right}</View>;
}
export function StateView({loading,error,onRetry,empty}:{loading?:boolean;error?:string;onRetry?:()=>void;empty?:string}){
  if(loading)return <View style={s.state}><ActivityIndicator color={C.accent}/><Text style={s.small}>Memuat laporan...</Text></View>;
  if(error)return <View style={s.state}><Icon name="warning-outline"/><Text style={[s.small,{textAlign:'center'}]}>{error}</Text>{onRetry&&<Button label="Coba lagi" onPress={onRetry} secondary/>}</View>;
  return empty?<View style={s.state}><Icon name="flower-outline" size={36}/><Text style={s.small}>{empty}</Text></View>:null;
}
export const s=StyleSheet.create({
  page:{flex:1,backgroundColor:C.bg},content:{padding:20,gap:16,paddingBottom:28},header:{flexDirection:'row',alignItems:'center',gap:12},
  eyebrow:{fontSize:12,color:C.accent,fontWeight:'800',letterSpacing:1.1,marginBottom:5},title:{fontSize:30,lineHeight:36,fontWeight:'800',color:C.text,letterSpacing:-.9},subtitle:{fontSize:13,color:C.muted,lineHeight:19,marginTop:5},
  button:{backgroundColor:C.accent,paddingVertical:14,paddingHorizontal:17,borderRadius:15,flexDirection:'row',justifyContent:'center',alignItems:'center',gap:8,minHeight:49},secondary:{backgroundColor:C.paper,borderWidth:1,borderColor:C.border},buttonText:{fontSize:14,fontWeight:'800',color:'#fff'},
  iconButton:{width:42,height:42,borderRadius:14,backgroundColor:C.pale,alignItems:'center',justifyContent:'center'},
  section:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:10},sectionTitle:{color:C.text,fontWeight:'800',fontSize:19,letterSpacing:-.4},badge:{paddingHorizontal:10,paddingVertical:5,borderRadius:100,alignSelf:'flex-start'},
  filter:{borderWidth:1,borderColor:C.border,borderRadius:100,paddingHorizontal:13,paddingVertical:9,backgroundColor:'#fff'},filterOn:{backgroundColor:C.accent,borderColor:C.accent},
  search:{flexDirection:'row',alignItems:'center',gap:10,backgroundColor:C.paper,borderWidth:1,borderColor:C.border,borderRadius:15,paddingHorizontal:13},
  card:{backgroundColor:C.paper,borderWidth:1,borderColor:C.border,borderRadius:17,padding:13,flexDirection:'row',alignItems:'center',gap:10},cardMain:{flex:1,flexDirection:'row',alignItems:'center',gap:12},categoryIcon:{width:45,height:45,borderRadius:15,alignItems:'center',justifyContent:'center'},cardTitle:{fontSize:15,color:C.text,fontWeight:'800'},small:{fontSize:12,color:C.muted,lineHeight:18},state:{alignItems:'center',justifyContent:'center',gap:12,padding:25,backgroundColor:C.paper,borderColor:C.border,borderWidth:1,borderRadius:15},
});
