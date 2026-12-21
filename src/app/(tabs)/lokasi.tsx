import React,{useMemo,useState} from 'react';
import {View,Text,Alert,SectionList,StyleSheet} from 'react-native';
import {useLocalSearchParams,useRouter} from 'expo-router';
import {useReports} from '../../store';
import {Category,CATEGORIES,COLORS as C,matchReport,Report,KindFilter,StatusFilter,canManage} from '../../model';
import {Filters,KindFilters,StatusFilters,FilterRow,Header,IconButton,Page,Search,ReportCard,StateView,s,Icon} from '../../ui';
export default function ReportsScreen(){
 const {reports,uid,loading,error,erase,retry}=useReports(),router=useRouter();
 const params=useLocalSearchParams<{category?:string;kind?:string;status?:string;ownership?:string}>();const [search,setSearch]=useState('');
 const category:Category|'all'=CATEGORIES.some(x=>x.id===params.category)?params.category as Category:'all';
 const kind:KindFilter=params.kind==='lost'||params.kind==='found'?params.kind:'all';
 const status:StatusFilter=params.status==='open'||params.status==='resolved'?params.status:'all';
 const ownership=params.ownership==='mine'?'mine':'all';
 const filtered=useMemo(()=>reports.filter(r=>matchReport(r,search,category,kind,status)&&(ownership==='all'||canManage(r,uid))).sort((a,b)=>b.updatedAt-a.updatedAt),[reports,search,category,kind,status,ownership,uid]);
 const sections=[{title:'Laporan kehilangan',data:filtered.filter(r=>r.kind==='lost')},{title:'Laporan temuan',data:filtered.filter(r=>r.kind==='found')}].filter(x=>x.data.length);
 const handleDelete=(r:Report)=>Alert.alert('Hapus laporan?',r.name+' akan dihapus.',[{text:'Batal',style:'cancel'},{text:'Hapus',style:'destructive',onPress:async()=>{try{await erase(r.id);}catch(e:any){Alert.alert('Gagal menghapus',e.message);}}}]);
 function handleEdit(item:Report){router.push({pathname:'/formeditlocation',params:{id:item.id}});}
 return <Page scroll={false}><View style={styles.top}><Header eyebrow="KOLEKSI LAPORAN" title="Barang hilang & temuan" right={<IconButton name="add" label="Tambah laporan" onPress={()=>router.navigate('/forminputlocation')}/>}/><Search value={search} onChange={setSearch}/>
 <FilterRow value={ownership} onChange={v=>router.setParams({ownership:v})} options={[{id:'all',label:'Semua laporan'},{id:'mine',label:'Laporan saya'}]}/><KindFilters value={kind} onChange={v=>router.setParams({kind:v})}/><StatusFilters value={status} onChange={v=>router.setParams({status:v})}/><Filters selected={category} onChange={v=>router.setParams({category:v})}/><Text style={s.small}>{filtered.length} hasil</Text></View>
 {(loading||error)?<View style={{padding:18}}><StateView loading={loading} error={error} onRetry={retry}/></View>:<SectionList sections={sections} keyExtractor={r=>r.id} stickySectionHeadersEnabled={false} contentContainerStyle={styles.list}
 renderSectionHeader={({section})=><Text style={styles.section}>{section.title}</Text>} ItemSeparatorComponent={()=> <View style={{height:9}}/>}
 renderItem={({item})=><ReportCard report={item} onPress={()=>router.push({pathname:'/report-detail',params:{id:item.id}})} right={canManage(item,uid)?<View style={{gap:6}}><IconButton name="create-outline" label="Edit laporan" onPress={()=>handleEdit(item)}/><IconButton name="trash-outline" danger label="Hapus laporan" onPress={()=>handleDelete(item)}/></View>:<Icon name="chevron-forward" color={C.muted} size={18}/>}/>}
 ListEmptyComponent={<StateView empty="Tidak ada laporan yang sesuai."/>}/>}
 </Page>;
}
const styles=StyleSheet.create({top:{padding:16,gap:6},list:{paddingHorizontal:18,paddingBottom:22},section:{fontSize:15,fontWeight:'800',color:C.rose,marginTop:14,marginBottom:9}});
