import React,{useMemo,useState} from 'react';
import {View,Text,StyleSheet} from 'react-native';
import {useRouter} from 'expo-router';
import {useReports} from '../../store';
import {COLORS as C,KindFilter,StatusFilter,matchReport} from '../../model';
import {Page,Header,KindFilters,StatusFilters,IconButton,ReportCard,StateView,s,Badge} from '../../ui';
import {ReportMap} from '../../ReportMap';
export default function MapScreen(){
 const {reports,error,loading,retry}=useReports();const router=useRouter();
 const [kind,setKind]=useState<KindFilter>('all'),[status,setStatus]=useState<StatusFilter>('open'),[selected,setSelected]=useState<string>();
 const filtered=useMemo(()=>reports.filter(r=>matchReport(r,'','all',kind,status)),[reports,kind,status]);
 const report=filtered.find(r=>r.id===selected);
 return <Page scroll={false}><View style={styles.top}><Header eyebrow="PETA LAPORAN" title="Cari di sekitar kampus" subtitle="Ketuk marker untuk melihat laporan." right={<IconButton name="add" label="Tambah laporan" onPress={()=>router.navigate('/forminputlocation')}/>}/>
 <KindFilters value={kind} onChange={v=>{setKind(v);setSelected(undefined);}}/><StatusFilters value={status} onChange={v=>{setStatus(v);setSelected(undefined);}}/>
 <View style={{flexDirection:'row',gap:6,flexWrap:'wrap'}}><Badge label="● Hilang" color={C.rose}/><Badge label="● Ditemukan" color={C.green} bg="#E3F2E8"/><Badge label="● Selesai" color="#5D5760" bg="#EEE8EC"/></View><Text style={s.small}>{filtered.length} titik laporan</Text></View>
 <View style={styles.map}>{(loading||error)?<StateView loading={loading} error={error} onRetry={retry}/>:<ReportMap reports={filtered} onSelect={setSelected}/>}</View>
 {report&&<View style={styles.bottom}><ReportCard report={report} onPress={()=>router.push({pathname:'/report-detail',params:{id:report.id}})} right={<IconButton name="chevron-forward" label="Detail laporan" onPress={()=>router.push({pathname:'/report-detail',params:{id:report.id}})}/>}/></View>}
 </Page>;
}
const styles=StyleSheet.create({top:{padding:18,gap:8},map:{flex:1,marginHorizontal:15,marginBottom:12,borderRadius:18,borderWidth:1,borderColor:C.border,overflow:'hidden'},bottom:{paddingHorizontal:15,paddingBottom:10}});
