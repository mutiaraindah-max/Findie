import {Stack} from 'expo-router';
import {StatusBar} from 'expo-status-bar';
import {ReportProvider} from '../store';
import {SessionProvider,useSession} from '../session';
import {COLORS as C} from '../model';
function Navigation(){
 const {uid}=useSession();
 return <ReportProvider key={uid??'signed-out'}><StatusBar style="dark"/><Stack screenOptions={{headerShown:false,contentStyle:{backgroundColor:C.bg}}}>
  <Stack.Protected guard={!uid}><Stack.Screen name="auth"/></Stack.Protected>
  <Stack.Protected guard={!!uid}><Stack.Screen name="(tabs)"/><Stack.Screen name="formeditlocation"/><Stack.Screen name="report-detail"/></Stack.Protected>
 </Stack></ReportProvider>;
}
export default function RootLayout(){return <SessionProvider><Navigation/></SessionProvider>;}
